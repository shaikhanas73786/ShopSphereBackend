import { findAllUsers } from './userServices.js';
import { updateOrderStatus } from './orderServices.js';
import orderModel from '../models/orderModel.js';

export const getAdminUsersService = async () => {
  return await findAllUsers();
};

export const getAdminOrdersService = async () => {
  return await orderModel.find().populate('user', 'name email phone').sort({ createdAt: -1 });
};

export const updateAdminOrderStatusService = async (orderId, status) => {
  return await updateOrderStatus(orderId, status);
};
