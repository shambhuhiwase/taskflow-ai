import ah from '../utils/asyncHandler.js';
import { suggest } from '../services/aiService.js';

export const suggestForTask = ah(async (req, res) => {
  res.json(await suggest(req.body));
});
