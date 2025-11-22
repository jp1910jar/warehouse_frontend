import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import "./Inventory.css";

const Inventory = () => {
    const [products, setProducts] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [productName, setProductName] = useState("");
    const [formData, setFormData] = useState({
        name: "",
        sku: "",
        quantity: "",
        maximumImportPrice: 0,
        maximumDistributionPrice: 0,
        image: null,
    });
    const [editIndex, setEditIndex] = useState(null);

    // 🔹 Fetch products
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/products", {
                    params: { name: productName },
                });
                if (res.data.success) {
                    setProducts(res.data.products);
                }
            } catch (err) {
                console.error("Error fetching products:", err);
            }
        };
        fetchProducts();
    }, [productName]);

    // 🔹 Handle image change
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, image: file });
        }
    };

    // 🔹 Handle submit (Create or Update)
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            const mip=Number(formData.maximumImportPrice)
            data.append("name", formData.name);
            data.append("sku", formData.sku);
            data.append("quantity", formData.quantity);
            data.append("maximumImportPrice", mip);
            data.append("maximumDistributionPrice",mip+(mip*0.40));
            if (formData.image instanceof File) {
                data.append("image", formData.image);
            }

            let res;
            if (editIndex !== null) {
                const productSku = products[editIndex].sku;
                res = await axios.put(
                    `http://localhost:5000/api/products/${productSku}`,
                    data,
                    { headers: { "Content-Type": "multipart/form-data" } }
                );

                if (res.data) {
                    const updatedProducts = [...products];
                    updatedProducts[editIndex] = res.data;
                    setProducts(updatedProducts);
                }
            } else {
                res = await axios.post(
                    "http://localhost:5000/api/products/create",
                    data,
                    { headers: { "Content-Type": "multipart/form-data" } }
                );

                if (res.data.success) {
                    setProducts([...products, res.data.product]);
                }
            }

            setFormData({
                name: "",
                sku: "",
                quantity: "",
                price: "",
                image: null,
            });
            setEditIndex(null);
            setShowForm(false);
        } catch (err) {
            console.error("Error saving product:", err);
            alert("Failed to save product");
        }
    };

    // 🔹 Handle edit
    const handleEdit = (index) => {
        const product = products[index];
        setFormData({
            name: product.name,
            sku: product.sku,
            quantity: product.quantity,
            maximumImportPrice: product.maximumImportPrice,
            maximumDistributionPrice:
                product.maximumImportPrice +
                (product.maximumImportPrice * 40) / 100,
            image: product.image,
        });

        setEditIndex(index);
        setShowForm(true);
    };

    // 🔹 Handle delete
    const handleDelete = async (index) => {
        const productSku = products[index].sku;
        if (!window.confirm("Are you sure you want to delete this product?")) return;

        try {
            const res = await axios.delete(
                `http://localhost:5000/api/products/${productSku}`
            );
            if (res.data.message) {
                setProducts(products.filter((_, i) => i !== index));
            }
        } catch (err) {
            console.error("Error deleting product:", err);
            alert("Failed to delete product");
        }
    };

    const totalStockValue = products.reduce(
        (sum, product) => sum + product.maximumImportPrice * product.quantity,
        0
    );

    return (
        <motion.div
            className="inventory-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        >
            <motion.div
                className="inventory-header"
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 80 }}
            >
                <h2 className="title-glow">Inventory</h2>
                <div className="inventory-button">
                    <motion.select
                        className="styled-dropdown"
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <option value="">Select Item</option>
                        {products.map((product, id) => (
                            <option key={id} value={product.name}>
                                {product.name}
                            </option>
                        ))}
                    </motion.select>
                    <motion.button
                        className="add-btn"
                        style={{ marginLeft: "5px" }}
                        onClick={() => setShowForm(true)}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        + Add Product
                    </motion.button>
                </div>
            </motion.div>

            <motion.table
                className="inventory-table"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
            >
                <thead>
                    <tr>
                        <th>Image</th>
                        <th>Name</th>
                        <th>SKU</th>
                        <th>Quantity</th>
                        <th>MIP</th>
                        <th>MDP</th>
                        <th>Stock Value</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    <AnimatePresence>
                        {products.length > 0 ? (
                            products.map((product, index) => (
                                <motion.tr
                                    key={product.sku || index}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.4 }}
                                    whileHover={{ scale: 1.02 }}
                                    className="row-hover"
                                >
                                    <td>
                                        {product.image ? (
                                            <img
                                                src={
                                                    product.image.startsWith(
                                                        "/uploads"
                                                    )
                                                        ? `http://localhost:5000${product.image}`
                                                        : product.image
                                                }
                                                alt={product.name}
                                                className="product-img"
                                            />
                                        ) : (
                                            "No Image"
                                        )}
                                    </td>
                                    <td>{product.name}</td>
                                    <td>{product.sku}</td>
                                    <td>{product.quantity}</td>
                                    <td>₹{product.maximumImportPrice}</td>
                                    <td>
                                        ₹
                                        {product.maximumImportPrice +
                                            (product.maximumImportPrice * 40) / 100}
                                    </td>
                                    <td>
                                        ₹
                                        {product.maximumImportPrice *
                                            product.quantity}
                                    </td>
                                    <td>
                                        <motion.button
                                            className="edit-btn"
                                            onClick={() => handleEdit(index)}
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.9 }}
                                        >
                                            Edit
                                        </motion.button>
                                        <motion.button
                                            className="delete-btn"
                                            onClick={() => handleDelete(index)}
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.9 }}
                                        >
                                            Delete
                                        </motion.button>
                                    </td>
                                </motion.tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6">No products available</td>
                            </tr>
                        )}
                    </AnimatePresence>
                </tbody>
            </motion.table>

            {products.length > 0 && (
                <motion.div
                    className="totals"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <p>
                        <strong>Total Stock Value:</strong> ₹{totalStockValue}
                    </p>
                </motion.div>
            )}

            {/* Popup Modal with animation */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        className="popup-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="popup-card"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 100 }}
                        >
                            <h3>
                                {editIndex !== null ? "Edit Product" : "Add Product"}
                            </h3>
                            <form onSubmit={handleSubmit}>
                                <input
                                    type="text"
                                    placeholder="Product Name"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            name: e.target.value,
                                        })
                                    }
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="SKU ID"
                                    value={formData.sku}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            sku: e.target.value,
                                        })
                                    }
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="Quantity"
                                    value={formData.quantity}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            quantity: e.target.value,
                                        })
                                    }
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="MIP"
                                    value={formData.maximumImportPrice}
                                    onChange={(e) => {
                                        const mip = Number(e.target.value);
                                        setFormData({
                                            ...formData,
                                            maximumImportPrice: mip,
                                            maximumDistributionPrice:
                                                mip + (mip * 40) / 100,
                                        });
                                    }}
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="MDP"
                                    value={formData.maximumDistributionPrice}
                                    readOnly
                                    required
                                />
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                />
                                <div className="form-actions">
                                    <motion.button
                                        type="submit"
                                        className="save-btn"
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                    >
                                        Save
                                    </motion.button>
                                    <motion.button
                                        type="button"
                                        className="cancel-btn"
                                        onClick={() => {
                                            setShowForm(false);
                                            setEditIndex(null);
                                        }}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                    >
                                        Cancel
                                    </motion.button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Inventory;
