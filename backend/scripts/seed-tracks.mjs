import {
  DynamoDBClient,
  BatchWriteItemCommand,
} from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient({ region: "eu-west-2" });

const tracks = [
  {
    id: "track-1",
    title: "Sample Track 1",
    artist: "Test Artist",
    genre: "General",
    duration: 0,
    coverKey: "covers/track-1.jpg",
    audioKey: "audio/AqRXiQkyxvI.mp3",
    createdAt: new Date().toISOString(),
  },
  {
    id: "track-2",
    title: "Sample Track 2",
    artist: "Test Artist 2",
    genre: "General",
    duration: 0,
    coverKey: "covers/track-2.jpg",
    audioKey: "audio/gNi_6U5Pm_o.mp3",
    createdAt: new Date().toISOString(),
  },
];

const items = tracks.map((t) => ({
  PutRequest: {
    Item: {
      id: { S: t.id },
      title: { S: t.title },
      artist: { S: t.artist },
      genre: { S: t.genre },
      duration: { N: String(t.duration) },
      coverKey: { S: t.coverKey },
      audioKey: { S: t.audioKey },
      createdAt: { S: t.createdAt },
    },
  },
}));

const result = await client.send(
  new BatchWriteItemCommand({
    RequestItems: {
      "music-tracks": items,
    },
  })
);

console.log("Seeded", tracks.length, "tracks");
console.log("Unprocessed items:", result.UnprocessedItems);