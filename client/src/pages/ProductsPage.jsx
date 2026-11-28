import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { useEffect, useState, useCallback } from "react";
import {
  addProduct,
  deleteProduct,
  getAllProducts,
  updateProduct,
} from "../api/productsApi";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import InventoryIcon from "@mui/icons-material/Inventory";

function ProductsPage() {
  const theme = useTheme();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [alerts, setAlerts] = useState({
    open: false,
    type: "success",
    msg: "",
  });
  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);

  const [newProduct, setNewProduct] = useState({
    product_id: "",
    barcode: "",
    product_name: "",
    product_name_singl: "",
    regular_item: false,
    stock_qty: 0,
    cost_price: 0,
    actual_price: 0,
    selling_price: 0,
  });
  const [editProduct, setEditProduct] = useState({});

  const [sortConfig, setSortConfig] = useState({
    field: "product_id",
    order: "asc",
  });

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);

      const res = await getAllProducts({
        page: page + 1,
        limit: rowsPerPage,
        search: search,
        sortBy: sortConfig.field,
        order: sortConfig.order,
      });

      console.log("API Response:", res);

      setProducts(res.data || []);
      setTotalProducts(res.totalProducts || 0);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search, sortConfig]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const requestSort = (field) => {
    setSortConfig((prev) => ({
      field,
      order: prev.field === field && prev.order === "asc" ? "desc" : "asc",
    }));

    setPage(0);
  };

  const openAddDialog = () => {
    setAddDialogOpen(true);
  };

  const openUpdateDialog = (product) => {
    setEditProduct(product);
    setUpdateDialogOpen(true);
  };

  const handleAddProduct = async () => {
    if (
      !newProduct.product_name ||
      newProduct.cost_price <= 0 ||
      newProduct.actual_price <= 0 ||
      newProduct.selling_price <= 0
    ) {
      setAlerts({
        open: true,
        type: "error",
        msg: "Please fill all required fields with valid values.",
      });
      return;
    }

    try {
      const res = await addProduct(newProduct);
      setProducts((prev) => [...prev, res.data]);
      setAlerts({
        open: true,
        type: "success",
        msg: "Product added successfully!",
      });
      setAddDialogOpen(false);
      setNewProduct({
        product_id: "",
        barcode: "",
        product_name: "",
        product_name_singl: "",
        regular_item: false,
        stock_qty: 0,
        cost_price: 0,
        actual_price: 0,
        selling_price: 0,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSubmit = async () => {
    const updatedProduct = {
      ...editProduct,
      stock_qty: Number(Number(editProduct.stock_qty).toFixed(2)),
    };

    if (
      !updatedProduct.product_name ||
      updatedProduct.cost_price <= 0 ||
      updatedProduct.actual_price <= 0 ||
      updatedProduct.selling_price <= 0
    ) {
      setAlerts({
        open: true,
        type: "error",
        msg: "Please fill all required fields with valid values.",
      });
      return;
    }

    try {
      await updateProduct(updatedProduct._id, updatedProduct);

      setProducts((prev) =>
        prev.map((p) => (p._id === updatedProduct._id ? updatedProduct : p)),
      );

      setAlerts({
        open: true,
        type: "success",
        msg: "Product Updated successfully!",
      });

      setUpdateDialogOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;
    await deleteProduct(id);
    setAlerts({
      open: true,
      type: "success",
      msg: "Product deleted successfully!",
    });
    if (products.length === 1 && page > 0) {
      setPage((prev) => prev - 1);
    } else {
      await fetchProducts();
    }

    setTotalProducts((prev) => prev - 1);
  };

  useEffect(() => {
    getAllProducts().then((res) => setProducts(res.data));
  }, []);

  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  // Handle change in rows per page
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <>
      {/* Add Product Dialog */}
      <Dialog
        open={addDialogOpen}
        onClose={() => setAddDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1, fontWeight: 600 }}>
          Add New Product
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid sx={{ minWidth: 230 }}>
              <TextField
                fullWidth
                label="Barcode"
                name="barcode"
                value={newProduct.barcode}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, barcode: e.target.value })
                }
              />
            </Grid>
            <Grid sx={{ minWidth: 230 }}>
              <TextField
                fullWidth
                label="Product Name *"
                name="product_name"
                value={newProduct.product_name}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, product_name: e.target.value })
                }
              />
            </Grid>

            <Grid sx={{ minWidth: 230 }}>
              <TextField
                fullWidth
                label="Product Name (Singlish)"
                name="product_name_singl"
                value={newProduct.product_name_singl}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    product_name_singl: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid sx={{ minWidth: 230 }}>
              <TextField
                fullWidth
                select
                label="Regular Item"
                name="regular_item"
                value={newProduct.regular_item}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    regular_item: e.target.value === true,
                  })
                }
              >
                <MenuItem value={true}>Yes</MenuItem>
                <MenuItem value={false}>No</MenuItem>
              </TextField>
            </Grid>

            {["stock_qty", "cost_price", "actual_price", "selling_price"].map(
              (field) => (
                <Grid key={field} xs={12} sm={6} sx={{ minWidth: 230 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label={
                      field === "stock_qty"
                        ? "Stock Quantity"
                        : field === "cost_price"
                          ? "Cost Price (Rs.) *"
                          : field === "actual_price"
                            ? "Actual Price (Rs.) *"
                            : "Selling Price (Rs.) *"
                    }
                    name={field}
                    value={newProduct[field]}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        [field]: e.target.value,
                      })
                    }
                  />
                </Grid>
              ),
            )}
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button
            onClick={() => setAddDialogOpen(false)}
            variant="outlined"
            tabIndex={2}
          >
            Cancel
          </Button>
          <Button onClick={handleAddProduct} variant="contained" tabIndex={1}>
            Add Product
          </Button>
        </DialogActions>
      </Dialog>

      {/* Update product Dialog */}
      <Dialog
        open={updateDialogOpen}
        onClose={() => setUpdateDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ pb: 1, fontWeight: 600 }}>
          Update Product
        </DialogTitle>

        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid sx={{ xs: 12, sm: 6, mt: 2, minWidth: 250 }}>
              <TextField
                fullWidth
                label="Product Name"
                value={editProduct.product_name}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    product_name: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid sx={{ xs: 12, sm: 6, mt: 2, minWidth: 250 }}>
              <TextField
                fullWidth
                label="Product Name (Singlish)"
                value={editProduct.product_name_singl}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    product_name_singl: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid sx={{ xs: 12, sm: 6, minWidth: 250 }}>
              <TextField
                fullWidth
                label="Barcode"
                value={editProduct.barcode}
                onChange={(e) =>
                  setEditProduct({ ...editProduct, barcode: e.target.value })
                }
              />
            </Grid>

            <Grid sx={{ xs: 12, minWidth: 250 }}>
              <TextField
                select
                fullWidth
                sx={{ minWidth: 230 }}
                label="Regular Item"
                name="regular_item"
                value={editProduct.regular_item}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    regular_item: e.target.value,
                  })
                }
              >
                <MenuItem value={true}>True</MenuItem>
                <MenuItem value={false}>False</MenuItem>
              </TextField>
            </Grid>

            <Grid sx={{ xs: 12, minWidth: 250 }}>
              <TextField
                fullWidth
                label="Stock Qty"
                value={editProduct.stock_qty}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    stock_qty: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid sx={{ xs: 12, minWidth: 250 }}>
              <TextField
                fullWidth
                label="Cost Price (Rs.) per Unit"
                value={editProduct.cost_price}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    cost_price: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid sx={{ xs: 12, minWidth: 250 }}>
              <TextField
                fullWidth
                label="Actual Price (Rs.) per Unit"
                value={editProduct.actual_price}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    actual_price: e.target.value,
                  })
                }
              />
            </Grid>

            <Grid sx={{ xs: 12, minWidth: 250 }}>
              <TextField
                fullWidth
                label="Selling Price (Rs.) per Unit"
                value={editProduct.selling_price}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    selling_price: e.target.value,
                  })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ padding: 2 }}>
          <Button
            variant="outlined"
            onClick={() => setUpdateDialogOpen(false)}
            tabIndex={2}
          >
            Cancel
          </Button>
          <Button variant="contained" onClick={handleUpdateSubmit} tabIndex={1}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>

      {/* Main Page */}
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        <Typography
          variant="h4"
          fontWeight="700"
          gutterBottom
          color="primary"
          sx={{ mb: 1, display: "flex", alignItems: "center", gap: 1 }}
        >
          <InventoryIcon sx={{ fontSize: 36 }} />
          Product Management
        </Typography>

        <Card sx={{ mb: 4, borderRadius: 3, boxShadow: 3 }}>
          <CardContent
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <TextField
              autoFocus
              placeholder="Search by name or barcode..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              variant="outlined"
              size="small"
              sx={{ width: { xs: "100%", sm: 320 } }}
            />

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openAddDialog}
              size="large"
              sx={{ borderRadius: 2, px: 4, py: 1.5 }}
            >
              New Product
            </Button>
          </CardContent>
        </Card>

        <Paper elevation={4} sx={{ borderRadius: 3, overflow: "hidden" }}>
          <TableContainer>
            <Table stickyHeader>
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor:
                      theme.palette.mode === "dark" ? "#2d2d2d" : "#f5f5f5",
                  }}
                >
                  <TableCell sx={{ fontWeight: 600 }}>
                    Product ID
                    <IconButton
                      size="small"
                      onClick={() => requestSort("product_id")}
                    >
                      {sortConfig.field === "product_id" &&
                      sortConfig.order === "asc"
                        ? "↑"
                        : "↓"}
                    </IconButton>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Product Name</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    Product Name (Sing)
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    Stock Qty
                    <IconButton
                      size="small"
                      onClick={() => requestSort("stock_qty")}
                    >
                      {sortConfig.field === "stock_qty" &&
                      sortConfig.order === "asc"
                        ? "↑"
                        : "↓"}
                    </IconButton>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Cost Price</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Actual Price</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Selling Price</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      Loading products...
                    </TableCell>
                  </TableRow>
                ) : products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      No products found.
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((product) => (
                    <TableRow key={product._id} hover>
                      <TableCell>{product.product_id}</TableCell>
                      <TableCell>{product.product_name}</TableCell>
                      <TableCell>{product.product_name_singl}</TableCell>

                      <TableCell>
                        {Number(product.stock_qty || 0).toFixed(2)}
                      </TableCell>

                      <TableCell>
                        {Number(product.cost_price).toFixed(2)}
                      </TableCell>

                      <TableCell>
                        {Number(product.actual_price).toFixed(2)}
                      </TableCell>

                      <TableCell>
                        {Number(product.selling_price).toFixed(2)}
                      </TableCell>

                      <TableCell>
                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            justifyContent: "center",
                          }}
                        >
                          <IconButton
                            color="primary"
                            onClick={() => openUpdateDialog(product)}
                          >
                            <EditIcon />
                          </IconButton>

                          <IconButton
                            color="error"
                            onClick={() => handleDelete(product._id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={totalProducts}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 15, 25, 50, 100]}
            />
          </TableContainer>
        </Paper>
      </Box>

      {/* Snackbar for Alert */}
      <Snackbar
        open={alerts.open}
        autoHideDuration={4000}
        onClose={() => setAlerts({ ...alerts, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setAlerts({ ...alerts, open: false })}
          severity={alerts.type}
          variant="filled"
          sx={{ borderRadius: 2 }}
        >
          {alerts.msg}
        </Alert>
      </Snackbar>
    </>
  );
}

export default ProductsPage;
