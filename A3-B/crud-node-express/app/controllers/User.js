const mongoose = require("mongoose");
const User = require("../model/user");

function handleError(res, error, fallbackMessage) {
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: "Invalid user id format" });
  }

  if (error && error.code === 11000) {
    return res.status(409).json({ message: "Email already exists" });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({ message: fallbackMessage, error: error.message });
}

exports.create = async (req, res) => {
  try {
    if (!req.body.email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = new User({
      email: req.body.email,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      phone: req.body.phone
    });

    const data = await user.save();
    return res.status(201).json({
      message: "User created successfully!!",
      user: data
    });
  } catch (error) {
    return handleError(res, error, "Failed to create user");
  }
};

exports.login = async (req, res) => {
  try {
    if (!req.body.email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({ message: "Invalid email" });
    }

    return res.status(200).json({
      message: "Login successful",
      user
    });
  } catch (error) {
    return handleError(res, error, "Failed to login user");
  }
};

exports.findAll = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.status(200).json(users);
  } catch (error) {
    return handleError(res, error, "Failed to fetch users");
  }
};

exports.findOne = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    return handleError(res, error, "Failed to fetch user");
  }
};

exports.update = async (req, res) => {
  try {
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: "Request body cannot be empty" });
    }

    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    return handleError(res, error, "Failed to update user");
  }
};

exports.destroy = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    return handleError(res, error, "Failed to delete user");
  }
};
