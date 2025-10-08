const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  createProduct,
  getProducts,
  getProductById,
  getProductByBarcode,
  updateProduct,
  deleteProduct,
  getProductsByShop,
  getProductsByCategory,
  getProductsByShopId,
  getProductsByName,
} = require("../controllers/productController");

router
  .route("/")
  .post(protect, authorize("shop_owner"), createProduct)
  .get(getProducts);

router.route("/barcode/:barcode").get(getProductByBarcode);

router.route("/shop").get(protect, authorize("shop_owner"), getProductsByShop);

router
  .route("/:id")
  .get(getProductById)
  .put(protect, authorize("shop_owner"), updateProduct)
  .delete(protect, authorize("shop_owner"), deleteProduct);

  router.route("/category/:categoryId").get(getProductsByCategory);

  router.route("/shop/:shopId").get(getProductsByShopId);
  router.route("/name/:name").get(getProductsByName);
module.exports = router;
