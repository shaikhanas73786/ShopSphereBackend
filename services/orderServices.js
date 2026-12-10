import orderModel from '../models/orderModel.js';
import cartModel from '../models/cartModel.js';

export const createOrderFromCart = async (userId, shippingAddress ,paymentMethod,selectedItems = 'COD') => {
  
  const cart = await cartModel.findOne({ user: userId }).populate('items.product');

  if(!selectedItems || selectedItems.length === 0){
    throw new Error("please select at least one item")
  }
  if (!cart || cart.items.length === 0) {
    throw new Error('Cart is empty. Cannot create order.');
  }

  const orderItems = [];
  let totalAmount = 0;

  for(const selectedItem of selectedItems){
    
    const cartItem = cart.items.find(
      (item)=>{
        return item.product._id.toString()===selectedItem.productId
      }
    );
    if(!cartItem){
      throw new Error("Selected product is not in your cart")
      
    }

    const itemTotal = cartItem.product.price * cartItem.quantity;
    totalAmount += itemTotal;

    orderItems.push({
      product: cartItem.product._id,
      title: cartItem.product.title,
      price: cartItem.product.price,
      quantity: cartItem.quantity
    });
  }


  const newOrder = new orderModel({
    user: userId,
    items: orderItems,
    totalAmount,
    shippingAddress,
    paymentMethod: paymentMethod || 'COD',
    status: 'pending'
  });

  const savedOrder = await newOrder.save();

  // remove item after order creation
  cart.items = cart.items.filter(
  (item) => {
    return !selectedItems.some(
      selectedItem =>
        selectedItem.productId === item.product._id.toString()
    );
  }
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
