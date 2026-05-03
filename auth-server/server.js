console.log("🔥 AUTH SERVER RUNNING THIS FILE");

const express = require("express");
const session = require("express-session");
const passport = require("passport");
const { WebAppStrategy } = require("ibmcloud-appid");
const cors = require("cors");

const app = express();

/* 🔥 CORS (frontend allow) */
app.use(cors({
  origin: "http://localhost:8080",
  credentials: true
}));

/* 🔥 SESSION (IMPORTANT FIX) */
app.use(session({
  secret: "truthshield",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,        // localhost pe false
    httpOnly: true,
    sameSite: "lax"
  }
}));

/* 🔥 PASSPORT INIT */
app.use(passport.initialize());
app.use(passport.session());

/* 🔥 IBM APP ID STRATEGY */
const webAppStrategy = new WebAppStrategy({
  clientId: "b4da02e4-9b81-4598-8a67-b41decf2aa43",
  tenantId: "236d1ebf-f128-4187-b44d-a877fdcff60e",
  secret: "ZmVjMjU5NWUtNjgzOS00OTJiLTlmNWYtZTgzMmNiMGVjOTI5",
  oauthServerUrl: "https://au-syd.appid.cloud.ibm.com/oauth/v4/236d1ebf-f128-4187-b44d-a877fdcff60e",
  redirectUri: "http://localhost:3000/callback"
});

passport.use(webAppStrategy);

/* 🔥 SESSION SERIALIZE */
passport.serializeUser((user, cb) => cb(null, user));
passport.deserializeUser((obj, cb) => cb(null, obj));

/* 🔥 ROOT (optional debug) */
app.get("/", (req, res) => {
  res.send("Backend Running 🚀");
});

/* 🔥 LOGIN */
app.get("/login", passport.authenticate(WebAppStrategy.STRATEGY_NAME));

/* 🔥 CALLBACK */
app.get("/callback",
  passport.authenticate(WebAppStrategy.STRATEGY_NAME, {
    failureRedirect: "/error"
  }),
  (req, res) => {
    console.log("✅ LOGIN SUCCESS");
    console.log("👤 USER:", req.user);

    return res.redirect("http://localhost:8080/");
  }
);

/* 🔥 ERROR */
app.get("/error", (req, res) => {
  res.send("Login Failed ❌");
});

/* 🔥 USER DATA */
app.get("/user", (req, res) => {
  res.json(req.user || null);
});

/* 🔥 SERVER START */
app.listen(3000, () => {
  console.log("🚀 Auth server running on http://localhost:3000");
});