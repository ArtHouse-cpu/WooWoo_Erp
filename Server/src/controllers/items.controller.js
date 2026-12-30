import mongoose from 'mongoose';
import Items from '../models/items.modal.js';

export const ITEM_UNITS = [
  'Kilogram (kg)',
  'Gram (g)',
  'Milligram (mg)',
  'Litre (L)',
  'Millilitre (ml)',
  'Piece (pcs)',
  'Dozen',
  'Packet',
  'Box',
  'Bottle',
  'Carton',
  'Bundle',
  'Pack',
  'Cup',
  'Tablespoon (tbsp)',
  'Teaspoon (tsp)',
  'Slice',
  'Serving',
  'Plate',
];

export const ITEM_CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Dairy Products',
  'Grains & Flour',
  'Spices & Seasonings',
  'Oils & Sauces',
  'Bakery Products',
  'Café & Beverages',
  'Frozen Foods',
  'Meat & Seafood',
  'Dry Fruits & Nuts',
  'Packaging Materials',
  'Cleaning Supplies',
  'Kitchen Supplies',
  'Other',
];

const UNIT_SET = new Set(ITEM_UNITS);
const CATEGORY_SET = new Set(ITEM_CATEGORIES);
const SORT_FIELDS = new Set(['name', 'category', 'unit', 'quantity', 'price', 'createdAt', 'totalValue']);

const escapeRegex = value => String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const toNumber = (value, fallback = 0) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const serializeItem = item => {
  const quantity = Math.max(0, toNumber(item.quantity, 0));
  const price = Math.max(0, toNumber(item.price, 0));
  return {
    _id: item._id,
    name: String(item.name || '').trim(),
    unit: String(item.unit || 'Piece (pcs)').trim() || 'Piece (pcs)',
    category: String(item.category || 'Other').trim() || 'Other',
    quantity,
    price,
    totalValue: Math.round(quantity * price * 100) / 100,
    createdAt:
      item.createdAt ||
      (item._id && mongoose.Types.ObjectId.isValid(item._id)
        ? new mongoose.Types.ObjectId(String(item._id)).getTimestamp()
        : undefined),
    updatedAt: item.updatedAt,
  };
};

const parseItemPayload = (body = {}, {partial = false} = {}) => {
  const errors = [];
  const data = {};

  if (body.name !== undefined || !partial) {
    const name = String(body.name || '').trim();
    if (!name) errors.push('Item name is required.');
    else data.name = name;
  }

  if (body.unit !== undefined || !partial) {
    const unit = String(body.unit || '').trim();
    if (!unit) errors.push('Unit is required.');
    else if (!UNIT_SET.has(unit)) errors.push('Select a valid unit.');
    else data.unit = unit;
  }

  if (body.category !== undefined || !partial) {
    const category = String(body.category || '').trim();
    if (!category) errors.push('Category is required.');
    else if (!CATEGORY_SET.has(category)) errors.push('Select a valid category.');
    else data.category = category;
  }

  if (body.quantity !== undefined || !partial) {
    const quantity = Number(body.quantity);
    if (!Number.isFinite(quantity) || quantity < 0) {
      errors.push('Quantity must be a valid non-negative number.');
    } else {
      data.quantity = quantity;
    }
  }

  if (body.price !== undefined || !partial) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0) {
      errors.push('Price must be a valid non-negative number.');
    } else {
      data.price = Math.round(price * 100) / 100;
    }
  }

  return {errors, data};
};

const findDuplicateName = async (name, excludeId) => {
  const query = {name: {$regex: `^${escapeRegex(name)}$`, $options: 'i'}};
  if (excludeId) query._id = {$ne: excludeId};
  return Items.findOne(query).select('_id name').lean();
};

const buildMatch = query => {
  const match = {};
  const search = String(query.search || '').trim();
  const category = String(query.category || '').trim();
  const unit = String(query.unit || '').trim();

  const clauses = [];
  if (search) clauses.push({name: {$regex: escapeRegex(search), $options: 'i'}});
  if (category && category !== 'All') {
    clauses.push(
      category === 'Other'
        ? {
            $or: [
              {category: 'Other'},
              {category: {$exists: false}},
              {category: null},
              {category: ''},
            ],
          }
        : {category},
    );
  }
  if (unit && unit !== 'All') {
    clauses.push(
      unit === 'Piece (pcs)'
        ? {
            $or: [
              {unit: 'Piece (pcs)'},
              {unit: {$exists: false}},
              {unit: null},
              {unit: ''},
            ],
          }
        : {unit},
    );
  }
  if (clauses.length === 1) return clauses[0];
  if (clauses.length > 1) match.$and = clauses;
  return match;
};

const summaryFromMatch = async match => {
  const [row] = await Items.aggregate([
    {$match: match},
    {
      $group: {
        _id: null,
        totalItems: {$sum: 1},
        categories: {$addToSet: {$ifNull: ['$category', 'Other']}},
        totalStockQuantity: {$sum: {$ifNull: ['$quantity', 0]}},
        totalInventoryValue: {
          $sum: {
            $multiply: [{$ifNull: ['$quantity', 0]}, {$ifNull: ['$price', 0]}],
          },
        },
      },
    },
  ]);

  return {
    totalItems: row?.totalItems || 0,
    totalCategories: Array.isArray(row?.categories)
      ? row.categories.filter(Boolean).length
      : 0,
    totalStockQuantity: Math.round((row?.totalStockQuantity || 0) * 1000) / 1000,
    totalInventoryValue: Math.round((row?.totalInventoryValue || 0) * 100) / 100,
  };
};

export const getItems = async (req, res) => {
  try {
    const match = buildMatch(req.query || {});
    const paginate = req.query.page !== undefined || req.query.limit !== undefined;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const sortBy = SORT_FIELDS.has(String(req.query.sortBy || ''))
      ? String(req.query.sortBy)
      : 'createdAt';
    const sortOrder = String(req.query.sortOrder || 'desc').toLowerCase() === 'asc' ? 1 : -1;

    const pipeline = [
      {$match: match},
      {
        $addFields: {
          quantity: {$ifNull: ['$quantity', 0]},
          price: {$ifNull: ['$price', 0]},
          unit: {$ifNull: ['$unit', 'Piece (pcs)']},
          category: {$ifNull: ['$category', 'Other']},
        },
      },
      {
        $addFields: {
          totalValue: {$multiply: ['$quantity', '$price']},
        },
      },
      {$sort: {[sortBy]: sortOrder, _id: -1}},
    ];

    if (paginate) {
      pipeline.push({$skip: (page - 1) * limit}, {$limit: limit});
    }

    const [items, total, summary] = await Promise.all([
      Items.aggregate(pipeline),
      Items.countDocuments(match),
      summaryFromMatch({}),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Items fetched successfully.',
      data: items.map(serializeItem),
      pagination: {
        page: paginate ? page : 1,
        limit: paginate ? limit : total,
        total,
        totalPages: paginate ? Math.max(1, Math.ceil(total / limit)) : 1,
      },
      summary,
    });
  } catch (error) {
    console.error('Get Items Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch items list.',
    });
  }
};

export const getItemById = async (req, res) => {
  try {
    const {id} = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({success: false, message: 'Invalid item id.'});
    }

    const item = await Items.findById(id).lean();
    if (!item) {
      return res.status(404).json({success: false, message: 'Item not found.'});
    }

    return res.status(200).json({
      success: true,
      message: 'Item fetched successfully.',
      data: serializeItem(item),
    });
  } catch (error) {
    console.error('Get Item Error:', error);
    return res.status(500).json({success: false, message: 'Failed to fetch item.'});
  }
};

export const createItems = async (req, res) => {
  try {
    const {errors, data} = parseItemPayload(req.body || {});
    if (errors.length) {
      return res.status(400).json({success: false, message: errors.join(' ')});
    }

    const duplicate = await findDuplicateName(data.name);
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: `${data.name} already exists in the items list.`,
      });
    }

    const newItem = await Items.create(data);
    return res.status(201).json({
      success: true,
      message: 'Item created successfully.',
      data: serializeItem(newItem),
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
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({success: false, message: 'Invalid item id.'});
    }

    const {errors, data} = parseItemPayload(req.body || {}, {partial: true});
    if (errors.length) {
      return res.status(400).json({success: false, message: errors.join(' ')});
    }
    if (!Object.keys(data).length) {
      return res.status(400).json({success: false, message: 'Nothing to update.'});
    }

    if (data.name) {
      const duplicate = await findDuplicateName(data.name, id);
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: `${data.name} already exists in the items list.`,
        });
      }
    }

    const updatedItem = await Items.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!updatedItem) {
      return res.status(404).json({success: false, message: 'Item not found.'});
    }

    return res.status(200).json({
      success: true,
      message: 'Item updated successfully.',
      data: serializeItem(updatedItem),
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
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({success: false, message: 'Invalid item id.'});
    }

    const deletedItem = await Items.findByIdAndDelete(id);
    if (!deletedItem) {
      return res.status(404).json({success: false, message: 'Item not found.'});
    }

    return res.status(200).json({
      success: true,
      message: 'Item deleted successfully.',
      data: serializeItem(deletedItem),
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
    const rawItems = Array.isArray(req.body?.items)
      ? req.body.items
      : Array.isArray(req.body?.names)
        ? req.body.names
        : null;

    if (!rawItems || rawItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid array of item names.',
      });
    }

    const prepared = [];
    const seen = new Set();

    for (const entry of rawItems) {
      const payload =
        typeof entry === 'string'
          ? {
              name: entry,
              unit: 'Piece (pcs)',
              category: 'Other',
              quantity: 0,
              price: 0,
            }
          : {
              name: entry?.name,
              unit: entry?.unit || 'Piece (pcs)',
              category: entry?.category || 'Other',
              quantity: entry?.quantity ?? 0,
              price: entry?.price ?? 0,
            };

      const {errors, data} = parseItemPayload(payload);
      if (errors.length) continue;
      const key = data.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      prepared.push(data);
    }

    if (!prepared.length) {
      return res.status(400).json({
        success: false,
        message: 'No valid item names found.',
      });
    }

    const existing = await Items.find({
      name: {$in: prepared.map(item => new RegExp(`^${escapeRegex(item.name)}$`, 'i'))},
    })
      .select('name')
      .lean();
    const existingNames = new Set(existing.map(item => String(item.name || '').toLowerCase()));
    const toInsert = prepared.filter(item => !existingNames.has(item.name.toLowerCase()));

    if (!toInsert.length) {
      return res.status(200).json({
        success: true,
        message: 'Inventory items inserted successfully.',
        total: 0,
        data: [],
      });
    }

    const result = await Items.insertMany(toInsert, {ordered: false});
    return res.status(201).json({
      success: true,
      message: 'Inventory items inserted successfully.',
      total: result.length,
      data: result.map(serializeItem),
    });
  } catch (error) {
    console.error('Bulk Create Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to insert inventory items.',
      error: error.message,
    });
  }
};
