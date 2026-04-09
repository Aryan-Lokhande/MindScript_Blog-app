// controller for admin related operations like login, fetching all blogs, fetching all comments, dashboard data, deleting comment, approving comment etc.
import jwt from "jsonwebtoken";
import Blog from "../models/Blog.js";
import Comment from "../models/comment.js";

export const adminLogin = async (req, res) => {
  const { email, password } = req.body;
  let role = null;
  let expectedPassword = null;

  try {
    if (email === process.env.ADMIN_EMAIL) {
      role = "admin";
      expectedPassword = process.env.ADMIN_PASSWORD;
    } else if (email === process.env.DEMO_EMAIL) {
      role = "demoUser";
      expectedPassword = process.env.DEMO_PASSWORD;
    } else {
      return res.json({ success: false, message: "User not found" });
    }

    if (password !== expectedPassword) {
      return res.json({ success: false, message: "Invalid Credentials" });
    }

    const token = jwt.sign({ email, role }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    return res.json({ success: true, token, role });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getAllBlogsAdmin = async (req, res) => {
  try {
    const blogs = await Blog.find({}).sort({ createAt: -1 });
    res.json({ success: true, blogs });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getAllComments = async (req, res) => {
  try {
    const comments = await Comment.find({})
      .populate("blog")
      .sort({ createAt: -1 });
    res.json({ success: true, comments });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getDashboard = async (req, res) => {
  try {
    const blogs = await Blog.countDocuments();
    const recentBlogs = await Blog.find({}).sort({ createAt: -1 }).limit(5);
    const comments = await Comment.countDocuments();
    const drafts = await Blog.countDocuments({ isPublished: false });
    const dashboardData = {
      blogs,
      comments,
      drafts,
      recentBlogs,
    };
    res.json({ success: true, dashboardData });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const deleteCommentById = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.json({
        success: false,
        message: "Only admin has the auth to DELETE a comment",
      });
    }
    const { id } = req.body;
    if (!id) {
      return res.json({ success: false, message: "Comment id is required" });
    }
    const deletedComment = await Comment.findByIdAndDelete(id);
    if (!deletedComment) {
      return res.json({ success: false, message: "Comment not found" });
    }
    return res.json({ success: true, message: "Comment deleted successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const approveCommentByID = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.json({
        success: false,
        message: "Only admin has the auth to APPROVE Comment",
      });
    }
    const { id } = req.body;
    if (!id) {
      return res.json({ success: false, message: "Comment id is required" });
    }

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.json({ success: false, message: "Comment not found" });
    }

    await Comment.findByIdAndUpdate(id, { isApproved: true }, { new: true });
    res.json({ success: true, message: "Comment Approved Successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
