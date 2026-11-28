import Product from "../models/productsModel.js";

export const getRegularProducts = async (req, res) => {
  try {
    const products = await Product.find({
      regular_item: true,
    })
      .select(
        "product_id barcode product_name product_name_singl regular_item stock_qty cost_price actual_price selling_price",
      )
      .sort({ product_name: 1 })
      .lean();

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
