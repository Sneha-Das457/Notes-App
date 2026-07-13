import asyncHandler from "../utils/asyncHandler.js";
import apiError from "../utils/apiError.js";
import apiResponse from "../utils/apiResponse.js";
import { prisma } from "../config/db.js";

const newNote = asyncHandler(async (req, res) => {
  const { title, content } = req.body;

  if (!title?.trim() || !content?.trim()) {
    throw new apiError(400, "All fields are required");
  }

  const note = await prisma.note.create({
    data: {
      title: title.trim(),
      content: content.trim(),
      userId: req.user.id,
    },
  });

  return res
    .status(201)
    .json(new apiResponse(201, note, "Note created successfully"));
});

const editNote = asyncHandler(async (req, res) => {
  const { title, content } = req.body;
  const { noteId } = req.params;

  if (!title?.trim() || !content?.trim()) {
    throw new apiError(400, "All fields are required");
  }

  const note = await prisma.note.findFirst({
    where: {
      id: noteId,
      userId: req.user.id,
    },
  });

  if (!note) {
    throw new apiError(404, "Note not found");
  }

  const updatedNote = await prisma.note.update({
    where: {
      id: noteId,
    },
    data: {
      title: title.trim(),
      content: content.trim(),
    },
  });

  return res
    .status(200)
    .json(new apiResponse(200, updatedNote, "Note updated successfully"));
});

const getNote = asyncHandler(async (req, res) => {
  const { noteId } = req.params;

  const note = await prisma.note.findFirst({
    where: {
      id: noteId,
      userId: req.user.id,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!note) {
    throw new apiError(404, "Note not found");
  }

  return res
    .status(200)
    .json(new apiResponse(200, note, "Note fetched successfully"));
});

const getAllNotes = asyncHandler(async (req, res) => {
  const notes = await prisma.note.findMany({
    where: {
      userId: req.user.id,
    },
    select: {
      id: true,
      title: true,
      content: true,
      isPinned: true,
      isFavourite: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return res
    .status(200)
    .json(new apiResponse(200, notes, "Notes fetched successfully"));
});

const toggleisPinned = asyncHandler(async (req, res) => {
  const { noteId } = req.params;

  const note = await prisma.note.findFirst({
    where: {
      id: noteId,
      userId: req.user.id,
    },
  });

  if (!note) {
    throw new apiError(404, "Note not found");
  }

  const updatedNote = await prisma.note.update({
    where: {
      id: noteId,
    },
    data: {
      isPinned: !note.isPinned,
    },
  });

  return res
    .status(200)
    .json(new apiResponse(200, updatedNote, "Pin status updated successfully"));
});

const toggleisFavourite = asyncHandler(async (req, res) => {
  const { noteId } = req.params;

  const note = await prisma.note.findFirst({
    where: {
      id: noteId,
      userId: req.user.id,
    },
  });

  if (!note) {
    throw new apiError(404, "Note not found");
  }

  const updatedNote = await prisma.note.update({
    where: {
      id: noteId,
    },
    data: {
      isFavourite: !note.isFavourite,
    },
  });

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        updatedNote,
        "Favourite status updated successfully",
      ),
    );
});

export {
  newNote,
  editNote,
  getNote,
  getAllNotes,
  toggleisPinned,
  toggleisFavourite,
};
