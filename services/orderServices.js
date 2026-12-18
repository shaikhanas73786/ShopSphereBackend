import orderModel from '../models/orderModel.js';
import cartModel from '../models/cartModel.js';
import productModel from '../models/productModel.js';

export const createOrderFromCart = async (userId, shippingAddress, paymentMethod, selectedItems) => {

  if (!selectedItems || selectedItems.length === 0) {
    throw new Error('Please select at least one item');
  }

  const cart = await cartModel.findOne({ user: userId }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw new Error('Cart is empty. Cannot create order.');
  }

  const orderItems = [];
  const seenIds = [];
  let totalAmount = 0;

  for (const selectedItem of selectedItems) {
    const productId = selectedItem.productId;

    // Fix 3: same product dobara select hua to error
    if (seenIds.includes(productId)) {
      throw new Error('Same product selected more than once');
    }
    seenIds.push(productId);

    // Cart mein ye item dhoondho
    const cartItem = cart.items.find(
      (item) => item.product._id.toString() === productId
    );
    if (!cartItem) {
      throw new Error('Selected product is not in your cart');
    }

    // Fix 2: stock check (order banane se pehle)
    if (cartItem.quantity > cartItem.product.stock) {
      throw new Error(
        `Only ${cartItem.product.stock} of ${cartItem.product.title} left in stock`
      );
    }

    totalAmount += cartItem.product.price * cartItem.quantity;

    orderItems.push({
      product: cartItem.product._id,
      title: cartItem.product.title,
      price: cartItem.product.price,
      quantity: cartItem.quantity,
    });
  }

  // Order save karo
  const savedOrder = await new orderModel({
    user: userId,
    items: orderItems,
    totalAmount,
    shippingAddress,
    paymentMethod: paymentMethod || 'COD',
    status: 'pending',
  }).save();

  // Fix 2: order ban gaya, ab stock kam karo
  for (const item of orderItems) {
    await productModel.updateOne(
      { _id: item.product },
      { $inc: { stock: -item.quantity } }
    );
  }

  // Sirf wahi items cart se hatao jo order mein gaye
  cart.items = cart.items.filter(
    (item) => !seenIds.includes(item.product._id.toString())
  );
  await cart.save();

  return savedOrder;
};


export const getUserOrders = async (userId) => {
  return await orderModel.find({ user: userId }).sort({ createdAt: -1 });
};

export const getOrderByIdForUser = async (orderId, userId) => {
  return await orderModel.findOne({ _id: orderId, user: userId });
};

export const getAllOrders = async () => {
  return await orderModel.find().populate('user', 'name email phone').sort({ createdAt: -1 });
};

export const updateOrderStatus = async (orderId, status) => {
  return await orderModel.findByIdAndUpdate(
    orderId,
    { status },
    { returnDocument: 'after', runValidators: true }
  );
};
