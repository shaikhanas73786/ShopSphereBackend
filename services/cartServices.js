
import cartModel from '../models/cartModel.js';
import productModel from '../models/productModel.js';


export const getCartByUserId = async (userId) => {
  let cart = await cartModel.findOne({ user: userId }).populate('items.product');
  return cart;
};

export const addToCart = async (userId, productId, quantity) => {
  const product = await productModel.findById(productId);
  if (!product) {
    throw new Error('Product not found');
  }

  let cart = await cartModel.findOne({ user: userId });
  if (!cart) {
    cart = new cartModel({ user: userId, items: [] });
  }

  const existingItemIndex = cart.items.findIndex(
    (item) => item.product.toString() === String(productId)
  );

  const parsedQty = Math.max(1, parseInt(quantity, 10) || 1);

  const currentQty = existingItemIndex > -1 ? cart.items[existingItemIndex].quantity : 0;
  const newQty = currentQty + parsedQty;

  if (newQty > product.stock) {
    throw new Error(`Only ${product.stock} items are available in stock`);
  }

  if (existingItemIndex > -1) {
    cart.items[existingItemIndex].quantity = newQty;
  } else {
    cart.items.push({ product: productId, quantity: parsedQty });
  }

  await cart.save();
  return await cartModel.findById(cart._id).populate('items.product');
};





export const removeFromCart = async (userId, productId) => {
  const cart = await cartModel.findOne({ user: userId });
  if (!cart) {
    throw new Error('Cart not found');
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== String(productId)
  );

  await cart.save();
  return await cartModel.findById(cart._id).populate('items.product');
};



export const clearCart = async (userId) => {
  const cart = await cartModel.findOne({ user: userId });
  if (!cart) {
    return { user: userId, items: [] };
  }

  cart.items = [];
  await cart.save();
  return await cartModel.findById(cart._id).populate('items.product');
};


export const updateCartQuantity = async (userId, productId, quantity) => {
  const cart = await cartModel.findOne({ user: userId });
  if (!cart) {
    throw new Error('Cart not found');
  }

  const cartItem = cart.items.find(
    (item) => item.product.toString() === String(productId)
  );
  if (!cartItem) {
    throw new Error('Product is not in your cart');
  }

  const parsedQty = parseInt(quantity, 10);
  if (!Number.isInteger(parsedQty) || parsedQty < 1) {
    throw new Error('Quantity must be at least 1');
  }

  const product = await productModel.findById(productId);
  if (product && parsedQty > product.stock) {
    throw new Error(`Only ${product.stock} items are available in stock`);
  }

  cartItem.quantity = parsedQty;
  await cart.save();
  return await cartModel.findById(cart._id).populate('items.product');
};
