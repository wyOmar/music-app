import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  GetCommand,
  PutCommand,
  DeleteCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";
import { getSignedUrl } from "@aws-sdk/cloudfront-signer";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl as getS3SignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);
const ssmClient = new SSMClient({});
const s3Client = new S3Client({});

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

const MEDIA_DOMAIN = process.env.MEDIA_DOMAIN;
const KEY_PAIR_ID = process.env.CF_KEY_PAIR_ID;
const MEDIA_BUCKET = process.env.MEDIA_BUCKET;

// Cache the private key in memory across invocations
let privateKey = null;

async function getPrivateKey() {
  if (privateKey) return privateKey;
  const param = await ssmClient.send(
    new GetParameterCommand({
      Name: process.env.CF_PRIVATE_KEY_PARAM,
      WithDecryption: true,
    })
  );
  privateKey = param.Parameter.Value;
  return privateKey;
}

function signUrl(path, expiresInSeconds) {
  const url = `https://${MEDIA_DOMAIN}/${path}`;
  const dateLessThan = new Date(
    Date.now() + expiresInSeconds * 1000
  ).toISOString();
  return getSignedUrl({
    url,
    keyPairId: KEY_PAIR_ID,
    privateKey: privateKey,
    dateLessThan,
  });
}

function isAdmin(event) {
  const groups =
    event.requestContext?.authorizer?.jwt?.claims?.["cognito:groups"];
  if (!groups) return false;
  if (Array.isArray(groups)) return groups.includes("admin");
  // API Gateway HTTP API may serialize as a string like "[admin]"
  return typeof groups === "string" && groups.includes("admin");
}

export const handler = async (event) => {
  const method = event.requestContext?.http?.method || "GET";
  const path = (event.rawPath || "/").replace(/^\/prod/, "") || "/";
  const userId = event.requestContext?.authorizer?.jwt?.claims?.sub;
  const body = event.body ? JSON.parse(event.body) : null;

  console.log(`${method} ${path} user=${userId}`);

  try {
    // Ensure private key is loaded
    await getPrivateKey();

    // ---------- Health ----------
    if (path === "/health") {
      return res(200, { status: "ok" });
    }

    // ---------- Admin: Upload Track ----------
    if (method === "POST" && path === "/admin/tracks") {
      if (!isAdmin(event)) {
        return res(403, { error: "Forbidden: admin only" });
      }

      const { title, artist, genre, duration } = body || {};
      if (!title || !artist) {
        return res(400, { error: "title and artist are required" });
      }

      const trackId = `track-${randomUUID()}`;
      const audioKey = `audio/${trackId}.mp3`;
      const coverKey = `covers/${trackId}.jpg`;

      const audioUploadUrl = await getS3SignedUrl(
        s3Client,
        new PutObjectCommand({
          Bucket: MEDIA_BUCKET,
          Key: audioKey,
          ContentType: "audio/mpeg",
        }),
        { expiresIn: 3600 }
      );

      const coverUploadUrl = await getS3SignedUrl(
        s3Client,
        new PutObjectCommand({
          Bucket: MEDIA_BUCKET,
          Key: coverKey,
          ContentType: "image/jpeg",
        }),
        { expiresIn: 3600 }
      );

      const track = {
        id: trackId,
        title,
        artist,
        genre: genre || "General",
        duration: duration || 0,
        audioKey,
        coverKey,
        createdAt: new Date().toISOString(),
      };

      await docClient.send(
        new PutCommand({
          TableName: process.env.TRACKS_TABLE,
          Item: track,
        })
      );

      return res(201, { track, audioUploadUrl, coverUploadUrl });
    }

    // ---------- Tracks ----------
    if (method === "GET" && path === "/tracks") {
      const tracks = await getAllTracks();
      const signed = tracks.map((t) => ({
        ...t,
        coverUrl: signUrl(t.coverKey, 86400),
      }));
      return res(200, signed);
    }

    if (method === "GET" && path === "/tracks/search") {
      const q = event.queryStringParameters?.q?.toLowerCase();
      if (!q) return res(400, { error: "Missing query parameter: q" });
      const tracks = await getAllTracks();
      const results = tracks
        .filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.artist.toLowerCase().includes(q) ||
            (t.genre && t.genre.toLowerCase().includes(q))
        )
        .map((t) => ({
          ...t,
          coverUrl: signUrl(t.coverKey, 86400),
        }));
      return res(200, results);
    }

    if (method === "GET" && path.match(/^\/tracks\/[\w-]+\/stream$/)) {
      const id = path.split("/")[2];
      const track = await getTrack(id);
      if (!track) return res(404, { error: "Track not found" });
      const signedAudioUrl = signUrl(track.audioKey, 3600);
      return res(200, { url: signedAudioUrl });
    }

    if (method === "GET" && path.match(/^\/tracks\/[\w-]+$/)) {
      const id = path.split("/")[2];
      const track = await getTrack(id);
      if (!track) return res(404, { error: "Track not found" });
      return res(200, {
        ...track,
        coverUrl: signUrl(track.coverKey, 86400),
      });
    }

    // ---------- Favorites ----------
    if (method === "GET" && path === "/favorites") {
      const result = await docClient.send(
        new QueryCommand({
          TableName: process.env.FAVORITES_TABLE,
          KeyConditionExpression: "userId = :uid",
          ExpressionAttributeValues: { ":uid": userId },
        })
      );
      return res(200, result.Items || []);
    }

    if (method === "POST" && path.match(/^\/favorites\/[\w-]+$/)) {
      const trackId = path.split("/")[2];
      await docClient.send(
        new PutCommand({
          TableName: process.env.FAVORITES_TABLE,
          Item: {
            userId,
            trackId,
            addedAt: new Date().toISOString(),
          },
        })
      );
      return res(201, { userId, trackId });
    }

    if (method === "DELETE" && path.match(/^\/favorites\/[\w-]+$/)) {
      const trackId = path.split("/")[2];
      await docClient.send(
        new DeleteCommand({
          TableName: process.env.FAVORITES_TABLE,
          Key: { userId, trackId },
        })
      );
      return res(204, null);
    }

    // ---------- Playlists ----------
    if (method === "GET" && path === "/playlists") {
      const result = await docClient.send(
        new QueryCommand({
          TableName: process.env.PLAYLISTS_TABLE,
          IndexName: "userId-index",
          KeyConditionExpression: "userId = :uid",
          ExpressionAttributeValues: { ":uid": userId },
        })
      );
      return res(200, result.Items || []);
    }

    if (method === "POST" && path === "/playlists") {
      const playlist = {
        id: randomUUID(),
        userId,
        name: body.name || "Untitled Playlist",
        createdAt: new Date().toISOString(),
      };
      await docClient.send(
        new PutCommand({
          TableName: process.env.PLAYLISTS_TABLE,
          Item: playlist,
        })
      );
      return res(201, playlist);
    }

    if (method === "GET" && path.match(/^\/playlists\/[\w-]+$/)) {
      const id = path.split("/")[2];
      const playlist = await docClient.send(
        new GetCommand({
          TableName: process.env.PLAYLISTS_TABLE,
          Key: { id },
        })
      );
      if (!playlist.Item)
        return res(404, { error: "Playlist not found" });

      const tracks = await docClient.send(
        new QueryCommand({
          TableName: process.env.PLAYLIST_TRACKS_TABLE,
          KeyConditionExpression: "playlistId = :pid",
          ExpressionAttributeValues: { ":pid": id },
        })
      );
      return res(200, {
        ...playlist.Item,
        tracks: tracks.Items || [],
      });
    }

    if (method === "PUT" && path.match(/^\/playlists\/[\w-]+$/)) {
      const id = path.split("/")[2];
      const existing = await docClient.send(
        new GetCommand({
          TableName: process.env.PLAYLISTS_TABLE,
          Key: { id },
        })
      );
      if (!existing.Item || existing.Item.userId !== userId) {
        return res(404, { error: "Playlist not found" });
      }
      const updated = {
        ...existing.Item,
        name: body.name || existing.Item.name,
      };
      await docClient.send(
        new PutCommand({
          TableName: process.env.PLAYLISTS_TABLE,
          Item: updated,
        })
      );
      return res(200, updated);
    }

    if (method === "DELETE" && path.match(/^\/playlists\/[\w-]+$/)) {
      const id = path.split("/")[2];
      await docClient.send(
        new DeleteCommand({
          TableName: process.env.PLAYLISTS_TABLE,
          Key: { id },
        })
      );
      return res(204, null);
    }

    // ---------- Playlist Tracks ----------
    if (
      method === "POST" &&
      path.match(/^\/playlists\/[\w-]+\/tracks$/)
    ) {
      const playlistId = path.split("/")[2];
      const item = {
        playlistId,
        trackId: body.trackId,
        position: body.position || 0,
        addedAt: new Date().toISOString(),
      };
      await docClient.send(
        new PutCommand({
          TableName: process.env.PLAYLIST_TRACKS_TABLE,
          Item: item,
        })
      );
      return res(201, item);
    }

    if (
      method === "DELETE" &&
      path.match(/^\/playlists\/[\w-]+\/tracks\/[\w-]+$/)
    ) {
      const parts = path.split("/");
      const playlistId = parts[2];
      const trackId = parts[4];
      await docClient.send(
        new DeleteCommand({
          TableName: process.env.PLAYLIST_TRACKS_TABLE,
          Key: { playlistId, trackId },
        })
      );
      return res(204, null);
    }

    return res(404, { error: "Not found", path });
  } catch (err) {
    console.error(err);
    return res(500, { error: "Internal server error" });
  }
};

// ---------- Helpers ----------
async function getAllTracks() {
  const result = await docClient.send(
    new ScanCommand({ TableName: process.env.TRACKS_TABLE })
  );
  return result.Items || [];
}

async function getTrack(id) {
  const result = await docClient.send(
    new GetCommand({
      TableName: process.env.TRACKS_TABLE,
      Key: { id },
    })
  );
  return result.Item || null;
}

function res(statusCode, body) {
  return {
    statusCode,
    headers,
    body: body ? JSON.stringify(body) : "",
  };
}