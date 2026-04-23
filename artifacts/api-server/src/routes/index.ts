import { Router, type IRouter } from "express";
import healthRouter from "./health";
import returnsRouter from "./returns";

const router: IRouter = Router();

router.use(healthRouter);
router.use(returnsRouter);

export default router;
