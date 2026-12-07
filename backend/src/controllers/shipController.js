import { getAllShips, getShipDetail } from '../services/shipService.js';

export async function listShips(req, res, next) {
  try {
    const { search, faction, hullType, rarity, page, pageSize } = req.query;
    const data = await getAllShips({ search, faction, hullType, rarity, page, pageSize });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function shipDetail(req, res, next) {
  try {
    const { name } = req.params;
    if (!name) {
      return res.status(400).json({ success: false, message: '缺少舰娘名称参数' });
    }
    const data = await getShipDetail(name);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
