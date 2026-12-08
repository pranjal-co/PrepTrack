
import { useState } from "react";
import axios from "axios";

const AUTH_URL = "http://localhost:5000/api/auth";

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (isLogin) {
        const response = await axios.post(`${AUTH_URL}/login`, {
          email,
          password,
        });

        const { token, user } = response.data;

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        onLogin();
      } else {
        const response = await axios.post(`${AUTH_URL}/register`, {
          name,
          email,
          password,
        });

        setMessage(response.data.message + ". You can now log in.");
        setIsLogin(true);
        setPassword("");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Check that your backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h1 style={styles.title}>PrepTrack</h1>
        <p style={styles.subtitle}>Your placement companion</p>

        <h2>{isLogin ? "Welcome back!" : "Create your account"}</h2>
        <p>{isLogin ? "Log in to continue" : "Register to get started"}</p>

        {!isLogin && (
          <input
            style={styles.input}
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        )}

        <input
          style={styles.input}
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <input
          style={styles.input}
          type="password"
          placeholder="Password (minimum 8 characters)"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          required
        />

        {error && <p style={styles.error}>{error}</p>}
        {message && <p style={styles.success}>{message}</p>}

        <button style={styles.button} type="submit" disabled={loading}>
          {loading
            ? "Please wait..."
            : isLogin
              ? "Log In"
              : "Create Account"}
        </button>

        <p style={styles.switchText}>
          {isLogin ? "Don't have an account?" : "Already registered?"}{" "}
          <button
            type="button"
            style={styles.link}
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
              setMessage("");
            }}
          >
            {isLogin ? "Register" : "Log In"}
          </button>
        </p>
      </form>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f5f3ff",
    fontFamily: "Arial, sans-serif",
    padding: "20px",
    boxSizing: "border-box",
  },
  card: {
    width: "100%",
    maxWidth: "400px",
    padding: "32px",
    background: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
    boxSizing: "border-box",
  },
  title: {
    color: "#7655d9",
    marginBottom: "4px",
  },
  subtitle: {
    color: "#777",
    marginTop: "0",
    marginBottom: "28px",
  },
  input: {
    display: "block",
    width: "100%",
    padding: "12px",
    margin: "14px 0",
    border: "1px solid #ddd",
    borderRadius: "8px",
    boxSizing: "border-box",
    fontSize: "14px",
  },
  button: {
    width: "100%",
    padding: "12px",
    background: "#7655d9",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "bold",
    marginTop: "8px",
  },
  error: {
    color: "#c62828",
    fontSize: "14px",
  },
  success: {
    color: "#237a3b",
    fontSize: "14px",
  },
  switchText: {
    textAlign: "center",
    fontSize: "14px",
    marginTop: "22px",
  },
  link: {
    border: "none",
    background: "none",
    color: "#7655d9",
    cursor: "pointer",
    fontWeight: "bold",
  },
};

export default Auth;
