import bcrypt from "bcrypt";
import cookieParser from "cookie-parser";
import express from "express";
import jwt from "jsonwebtoken";
import usermodel from "./models/usermodel.js";
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.use(cookieParser());
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.render("index");
});

app.post("/create", async (req, res) => {
  const { username, email, password, age } = req.body;
  bcrypt.genSalt(10, (err, salt) => {
    bcrypt.hash(password, salt, async (err, hash) => {
      //   console.log(hash);
      let user = await usermodel.create({
        username,
        email,
        password: hash,
        age,
      });

      let token = jwt.sign(
        {
          email: email,
        },
        "secreate"
      );
      res.cookie("token", token);
      res.send(user);
    });
  });
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  let user = await usermodel.findOne({ email: req.body.email });
  if (!user) {
    return res.send("something went wrong");
  }
  bcrypt.compare(req.body.password, user.password, (err, result) => {
    if (result) {
      let token = jwt.sign(
        {
          email: user.email,
        },
        "secreate"
      );
      res.cookie("token", token);
      res.send("you can login");
    } else {
      res.send("you cannot login");
    }
  });
});

app.get("/logout", (req, res) => {
  res.cookie("token", " ");
  res.redirect("/");
});
app.listen(3000, () => {
  console.log("started");
});
