import { Product } from '../models/index.js';

const normalizeCategory = (value) => {
  if (!value) return '';
  const raw = String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');

  if (raw === 'cafe' || raw === 'cafes') return 'cafes';
  if (raw === 'empanada' || raw === 'empanadas') return 'empanadas';
  if (raw === 'masa-dulce' || raw === 'masadulce' || raw === 'masas-dulces' || raw === 'masasdulces') return 'masas-dulces';
  if (raw === 'masa-salada' || raw === 'masasalada' || raw === 'masas-saladas' || raw === 'masassaladas') return 'masas-saladas';
  if (raw === 'refresco' || raw === 'refrescos') return 'refrescos';

  return raw;
};

export const getProducts = async (req, res, next) => {
  try {
    const products = await Product.findAll({ where: { deleted: false, active: true }, order: [['createdAt', 'DESC']] });
    res.json(products);
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({ where: { id: req.params.id, deleted: false } });
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    console.log('REQ BODY PRODUCT:', req.body);
    console.log('REQ USER:', req.user);
    console.log('ROLE:', req.user?.role);
    const { name, description, price, image, category } = req.body;
    if (!name || !description || Number.isNaN(Number(price)) || Number(price) < 0 || !category) {
      return res.status(400).json({ message: 'Nombre, descripción, precio válido y categoría son obligatorios.' });
    }
    const product = await Product.create({
      name,
      description,
      price,
      image: image || '',
      category: normalizeCategory(category),
      active: true,
      deleted: false,
    });
    console.log('Producto creado:', product.toJSON());
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { name, description, price, image, category, active } = req.body;
    const product = await Product.findOne({ where: { id: req.params.id, deleted: false } });
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    if (!name || !description || Number.isNaN(Number(price)) || Number(price) < 0 || !category) {
      return res.status(400).json({ message: 'Nombre, descripción, precio válido y categoría son obligatorios.' });
    }
    await product.update({
      name,
      description,
      price,
      image: image || '',
      category: normalizeCategory(category),
      active: active ?? product.active,
    });
    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ where: { id: req.params.id, deleted: false } });
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    await product.update({ deleted: true, active: false });
    res.json({ message: 'Producto eliminado lógicamente.' });
  } catch (error) {
    next(error);
  }
};
