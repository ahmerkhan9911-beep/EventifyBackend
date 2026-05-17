const { query } = require('../config/db');

const getAllCategories = async (req, res) => {
  try {
    const categories = await query(`
      SELECT c.*, 
             (SELECT COUNT(*) FROM events WHERE category_id = c.id) as event_count
      FROM categories c
      ORDER BY c.name
    `);

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error fetching categories' });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    // Check if category already exists
    const existingCategory = await query('SELECT id FROM categories WHERE name = ?', [name]);
    if (existingCategory.length > 0) {
      return res.status(400).json({ message: 'Category with this name already exists' });
    }

    const result = await query(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name, description]
    );

    const newCategory = await query('SELECT * FROM categories WHERE id = ?', [result.insertId]);

    res.status(201).json({
      message: 'Category created successfully',
      category: newCategory[0]
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Server error creating category' });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    // Check if category exists
    const categories = await query('SELECT * FROM categories WHERE id = ?', [id]);
    if (categories.length === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if name conflicts with another category
    const existingCategory = await query('SELECT id FROM categories WHERE name = ? AND id != ?', [name, id]);
    if (existingCategory.length > 0) {
      return res.status(400).json({ message: 'Category with this name already exists' });
    }

    await query(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?',
      [name, description, id]
    );

    const updatedCategory = await query('SELECT * FROM categories WHERE id = ?', [id]);

    res.json({
      message: 'Category updated successfully',
      category: updatedCategory[0]
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Server error updating category' });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category exists
    const categories = await query('SELECT * FROM categories WHERE id = ?', [id]);
    if (categories.length === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if category has events
    const eventsCount = await query('SELECT COUNT(*) as count FROM events WHERE category_id = ?', [id]);
    if (eventsCount[0].count > 0) {
      return res.status(400).json({ message: 'Cannot delete category with existing events' });
    }

    await query('DELETE FROM categories WHERE id = ?', [id]);

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error deleting category' });
  }
};

module.exports = {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
