import crypto from 'crypto';
import path from 'path';
import DriveFile from '../models/driveFile.model.js';

import {
  createUploadUrl,
  createViewUrl,
  headObject,
  deleteObject,
} from '../utils/s3.js';
import mongoose from 'mongoose';

const MAX_BYTES = 500 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]);

const kindFromMime = mimeType => {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (
    mimeType.includes('sheet') ||
    mimeType.includes('excel') ||
    mimeType === 'text/csv'
  ) {
    return 'sheet';
  }
  return 'doc';
};

const safeFileName = name =>
  path.basename(String(name || 'file')).replace(/[^\w.\-]+/g, '_');

//createDriveUploadUrl
export const createDriveUploadUrl = async (req, res) => {
  try {
    const {
      fileName,
      mimeType,
      size,
      segment,
      tags = [],
      title,
    } = req.body || {};
    console.log(req.body)

    if (!fileName || !mimeType || !size || !segment) {
      return res.status(400).json({
        success: false,
        message: 'fileName, mimeType, size, and segment are required',
      });
    }

    if (!ALLOWED_TYPES.has(mimeType)) {
      return res.status(400).json({
        success: false,
        message: 'This file type is not allowed',
      });
    }

    if (
      !Number.isFinite(Number(size)) ||
      Number(size) <= 0 ||
      Number(size) > MAX_BYTES
    ) {
      return res.status(400).json({
        success: false,
        message: 'Each file must be 500 MB or similar',
      });
    }
    const cleanName = safeFileName(fileName);
    const key = `drive/${req.user.userId}/${crypto.randomUUID()}-${cleanName}`;

    const file = await DriveFile.create({
      name: String(title || cleanName).trim(),
      originalName: cleanName,
      key,
      mimeType,
      size: Number(size),
      kind: kindFromMime(mimeType),
      segment: String(segment).trim(),
      tags: Array.isArray(tags)
        ? tags.map(tag => String(tag).trim()).filter(Boolean)
        : [],
      status: 'pending',
      uploadedBy: {
        userId: req.user?.userId ?? null,
        name: req.user?.name ?? null,
      },
    });
    const uploadUrl = await createUploadUrl({key, contentType: mimeType});

    return res.status(201).json({
      success: true,
      fileId: file._id,
      key,
      uploadUrl,
      headers: {
        'Content-Type': mimeType,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Could not create upload URL',
    });
  }
};
//completeDriveUpload
export const completeDriveUpload = async (req, res) => {
  try {
    const file = await DriveFile.findById(req.params.id);
    console.log(file)
    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }
    const object = await headObject(file.key);
    const uploadedSize = Number(object.ContentLength || 0);

    if (!uploadedSize) {
      return res.status(400).json({
        success: false,
        message: 'File was not found in s3',
      });
    }
    file.size = uploadedSize;
    file.status = 'ready';
    await file.save();

    const viewUrl = await createViewUrl(file.key);
    return res.status(200).json({
      success: true,
      file: {
        ...file.toObject(),
        viewUrl,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Could not complete upload!!',
    });
  }
};

//Get by Id
export const getDriveFileById = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(id)

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid file ID",
      });
    }

    const file = await DriveFile.findById(id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "Drive file not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Drive file fetched successfully",
      data: file,
    });

  } catch (error) {
    console.error("Get Drive File Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

//listDriveFiles
export const listDriveFiles = async (req, res) => {
  try {
    const files = await DriveFile.find({ status: 'ready' }).sort({ createdAt: -1 }).lean();

    const withUrls = await Promise.all(
      files.map(async (file) => ({
        ...file,
        viewUrl: await createViewUrl(file.key),
      })),
    );

    return res.status(200).json({ success: true, files: withUrls });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Could not list files',
    });
  }
};

//deleteDriveFile 
export const deleteDriveFile = async (req, res) => {
  try {
    const file = await DriveFile.findById(req.params.id);
    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    await deleteObject(file.key);
    await file.deleteOne();

    return res.status(200).json({ success: true, message: 'File deleted' });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Could not delete file',
    });
  }
};
