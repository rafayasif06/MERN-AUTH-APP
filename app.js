const express = require("express");
const ejs = require("ejs");
const userModel = require("./models/user");
const bcrypt = require("bcrypt");

const app = express();

const genSalt = 10;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set("view engine", "ejs");
app.get("/", (req, res) => {
  res.render("Home");
});
// Signup
app.post("/create", async (req, res) => {
  try {
    const { email, password } = req.body;
    const existingUser = await userModel.findOne({ email });
    if (existingUser) return res.send("user already exists");
    bcrypt.genSalt(genSalt, function (err, salt) {
      bcrypt.hash(password, salt, async function (err, hash) {
        let user = await userModel.create({ email, password: hash });
        res.send("user created");
        console.log(user);
      });
    });
  } catch (err) {
    console.log(err);
  }
});

// Update User
app.post("/update", async (req, res) => {
  try {
    const {
      email,
      "new-password": newPassword,
      "old-password": oldPassword,
    } = req.body;
    const user = await userModel.findOne({ email: req.body.email });
    if (!user) {
      return res.send("user not found");
    } else {
      bcrypt.compare(oldPassword, user.password, async function (err, result) {
        if (err) {
          console.log("error:", err);
        }
        if (result) {
          bcrypt.genSalt(genSalt, function (err, salt) {
            bcrypt.hash(newPassword, salt, async function (err, hash) {
              const updatedUser = await userModel.findOneAndUpdate(
                { email },
                { password: hash },
                { new: true },
              );
              res.send("password changed")
              console.log(updatedUser);
            });
          });
        }
      });
    }
  } catch (err) {
    console.log(err);
  }
});

app.post("/login", async (req, res) => {
  try {
    const user = await userModel.findOne({ email: req.body.email });
    if (!user) return res.send("user not found");
    bcrypt.compare(req.body.password, user.password, function (err, result) {
      if (err) {
        console.log("error: ---------", err);
      } else {
        if (result) {
          return res.send("found");
        } else {
          return res.send("something went wrong");
        }
      }
    });
  } catch (err) {
    console.log(err);
  }
});

const PORT = 3000;
app.listen(PORT);
