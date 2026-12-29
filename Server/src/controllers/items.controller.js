import mongoose from 'mongoose';
import Items from '../models/items.modal.js';

export const getItems = async (req, res) => {
  try {
    const items = await Items.find().sort({createdAt: -1});

    return res.status(200).json({
      success: true,
      message: 'Items fetched successfully.',
      data: items,
    });
  } catch (error) {
    console.error('Get Items Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch items list.',
    });
  }
};

export const createItems = async (req, res) => {
  try {
    const {name} = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Item name is required.',
      });
    }

    const newItem = await Items.create({
      name: name.trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Item created successfully.',
      data: newItem,
    });
  } catch (error) {
    console.error('Create Item Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to create item.',
    });
  }
};

export const updateItems = async (req, res) => {
  try {
    const {id} = req.params;
    const {name} = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Item name is required.',
      });
    }

    const updatedItem = await Items.findByIdAndUpdate(
      id,
      {name: name.trim()},
      {new: true, runValidators: true},
    );

    if (!updatedItem) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Item updated successfully.',
      data: updatedItem,
    });
  } catch (error) {
    console.error('Update Item Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update item.',
    });
  }
};

export const deleteItems = async (req, res) => {
  try {
    const {id} = req.params;

    const deletedItem = await Items.findByIdAndDelete(id);

    if (!deletedItem) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Item deleted successfully.',
      data: deletedItem,
    });
  } catch (error) {
    console.error('Delete Item Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete item.',
    });
  }
};

export const createBulk = async (req, res) => {
    try {
        const { names } = req.body;

        // console.log("Names of items:", names);

        if (!Array.isArray(names) || names.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid array of item names."
            });
        }

        const uniqueNames = [
            ...new Set(
                names
                    .filter(name => typeof name === "string" && name.trim())
                    .map(name => name.trim())
            )
        ];

        if (uniqueNames.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid item names found."
            });
        }

        const result = await Items.insertMany(
            uniqueNames.map(name => ({ name })),
            { ordered: false }
        );

        return res.status(201).json({
            success: true,
            message: "Inventory items inserted successfully.",
            total: result.length,
            data: result
        });

    } catch (error) {
        console.error("Bulk Create Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to insert inventory items.",
            error: error.message
        });
    }
};

