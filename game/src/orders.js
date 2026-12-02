// Verdant Vale v3 — orders: three villagers who pay over the market
// for the crops they want, with a progress bar each. An order pays 1.5x
// the market price, so a filled order is worth more than the basket —
// the reason to plant what someone asked for instead of what is easy.
import { CROPS, VILLAGERS } from './config.js';
import { sellPrice } from './garden.js';

export function villager(id) {
  return VILLAGERS.find((v) => v.id === id);
}

export function priceOrder(state, order) {
  order.reward = Math.round(sellPrice(state, order.crop) * order.need * 1.5);
  return order;
}

export function fillOrders(state) {
  let paid = 0;
  for (const order of state.orders) {
    if (order.paid) continue;
    if (order.got >= order.need) {
      priceOrder(state, order);
      state.coins += order.reward;
      order.paid = true;
      paid += order.reward;
    }
  }
  return paid;
}

export function orderLine(order) {
  const v = villager(order.villager);
  const crop = CROPS[order.crop];
  const status = order.paid ? 'DONE' : `${order.got}/${order.need}`;
  return { villager: v.name, color: v.color, crop: crop.name, status, reward: order.reward, paid: order.paid };
}

export function nextOrder(state, index) {
  const v = VILLAGERS[index % VILLAGERS.length];
  const crop = v.wants[(state.day + index) % v.wants.length];
  return { villager: v.id, crop, need: 2 + (index % 2), got: 0, paid: false, reward: 0 };
}
