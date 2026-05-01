import "./LoginScreen.css";

export default function LoginScreen({ onLogin }) {
  return (
    <div className="login-screen">
      <div className="login-bg">
        <div className="login-gradient"></div>
      </div>
      
      <div className="login-content">
        <div className="login-card">
          <div className="login-logo">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M9 8.5V15.5L16 12L9 8.5Z" fill="currentColor"/>
            </svg>
          </div>
          
          <h1 className="login-title"></h1>
          <p className="login-subtitle">Stream your favorite music</p>
          
          <button className="login-btn" onClick={onLogin}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
              <polyline points="10 17 15 12 10 7"/>
              <line x1="15" y1="12" x2="3" y2="12"/>
            </svg>
            Sign in with Cognito
          </button>
          
          <p className="login-terms">
            
          </p>
        </div>
        

      </div>
    </div>
  );
}
