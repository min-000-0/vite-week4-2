import { useState, useEffect, useRef } from "react";
import * as bootstrap from "bootstrap";
import axios from "axios";

import "./assets/style.css";
import ProductModal from "./components/ProductModal";
import Pagination from "./components/Pagination";

const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

/* 定義商品表單的初始資料，供新增、編輯及重置表單時共用 */
const INITIAL_TEMPLATE_DATA = {
  id: "",
  title: "",
  category: "",
  origin_price: "",
  price: "",
  unit: "",
  description: "",
  content: "",
  is_enabled: false,
  imageUrl: "",
  imagesUrl: [],
};

function App() {
  /* 管理登入驗證狀態 */
  const [isAuth, setIsAuth] = useState(false);

  /* 儲存登入表單資料 */
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  /* 記錄是否曾嘗試送出表單 */
  const [submitted, setSubmitted] = useState(false);

  /* 儲存商品列表 */
  const [products, setProducts] = useState([]);

  /* 商品表單資料模板 */
  const [templateData, setTemplateData] = useState(INITIAL_TEMPLATE_DATA);

  /* 管理分頁狀態 */
  const [pagination, setPagination] = useState({});

  /* Modal 控制相關狀態 */
  const productModalRef = useRef(null);
  const [modalType, setModalType] = useState("");

  /* 更新登入表單欄位 */
  const handleInputChange = (e) => {
    const { value, name } = e.target;
    setFormData((preData) => ({
      ...preData,
      [name]: value,
    }));
  };

  /* 向 API 取得商品列表 */
  const getProduct = async (page = 1) => {
    try {
      const res = await axios.get(
        `${API_BASE}/api/${API_PATH}/admin/products?page=${page}`,
      );
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch (error) {
      console.log(error.response);
    }
  };

  /* 送出登入表單 */
  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (!formData.username.trim() || !formData.password.trim()) {
      return;
    }
    try {
      const res = await axios.post(`${API_BASE}/admin/signin`, formData);
      const { expired, token } = res.data;
      document.cookie = `hexToken=${token};expires=${new Date(expired).toUTCString()};`;
      axios.defaults.headers.common["Authorization"] = token;
      setIsAuth(true);
      getProduct();
    } catch (error) {
      setIsAuth(false);
      console.dir(error.response?.data?.message || error.message);
    }
  };

  /* 驗證目前登入狀態 */
  useEffect(() => {
    /* 從 Cookie 取得登入 Token */
    const token = document.cookie
      .split(";")
      .find((row) => row.trim().startsWith("hexToken="))
      ?.split("=")[1];

    /* 若有 Token，設定 Axios 的預設授權標頭 */
    if (token) {
      axios.defaults.headers.common.Authorization = token;
    }

    /* 向 API 驗證登入狀態 */
    const checkLogin = async () => {
      try {
        const res = await axios.post(`${API_BASE}/api/user/check`);
        console.log(res.data);
        setIsAuth(true);
        getProduct();
      } catch (error) {
        console.log(error.response?.data.message);
      }
    };

    checkLogin();
  }, []);

  /* 初始化商品 Modal */
  useEffect(() => {
    const modal = new bootstrap.Modal("#productModal", {
      keyboard: false,
    });

    productModalRef.current = modal;

    /* 元件卸載時清除 Modal 實例 */
    return () => {
      modal.dispose();
      productModalRef.current = null;
    };
  }, []);

  /* 開啟商品視窗 */
  const openProductModal = (type, products) => {
    /* 設定 Modal 類型並顯示 */
    setModalType(type);
    setTemplateData(() => ({
      ...INITIAL_TEMPLATE_DATA,
      ...products,
    }));
    productModalRef.current.show();
  };

  /* 關閉商品視窗 */
  const closeProductModal = () => {
    productModalRef.current.hide();
  };

  /* 商品表單輸入處理 */
  const handleModalInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setTemplateData((prevData) => ({
      ...prevData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  /* 商品表單圖片輸入處理 */
  const handleModalImageChange = (index, value) => {
    setTemplateData((pre) => {
      const newImages = [...pre.imagesUrl];
      newImages[index] = value;

      // 填寫最後一個空輸入框時，自動新增空白輸入框
      if (
        value !== "" &&
        index === newImages.length - 1 &&
        newImages.length < 5
      ) {
        newImages.push("");
      }

      // 清空輸入框時，移除最後的空白輸入框
      if (
        value === "" &&
        newImages.length > 1 &&
        newImages.at(-1) === "" &&
        newImages.at(-2) === ""
      ) {
        newImages.pop();
      }

      return {
        ...pre,
        imagesUrl: newImages,
      };
    });
  };

  /* 新增圖片按鈕邏輯 */
  const handleAddImage = () => {
    setTemplateData((pre) => {
      const newImages = [...pre.imagesUrl];
      newImages.push("");
      return {
        ...pre,
        imagesUrl: newImages,
      };
    });
  };

  /* 刪除圖片按鈕邏輯 */
  const handleDeleteImage = () => {
    setTemplateData((pre) => {
      const newImages = [...pre.imagesUrl];
      newImages.pop();
      return {
        ...pre,
        imagesUrl: newImages,
      };
    });
  };

  /* 上傳圖片邏輯 */
  const uploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const formData = new FormData();
      formData.append("file-to-upload", file);

      const res = await axios.post(
        `${API_BASE}/api/${API_PATH}/admin/upload`,
        formData,
      );

      setTemplateData((pre) => ({
        ...pre,
        imageUrl: res.data.imageUrl,
      }));
    } catch (error) {
      console.log(error.response);
    }
  };

  /* 更新產品邏輯 */
  const updateProduct = async (id) => {
    let url = `${API_BASE}/api/${API_PATH}/admin/product`;
    let method = "post";
    if (modalType === "edit") {
      url = `${API_BASE}/api/${API_PATH}/admin/product/${id}`;
      method = "put";
    }

    const productData = {
      data: {
        ...templateData,
        origin_price: Number(templateData.origin_price),
        price: Number(templateData.price),
        is_enabled: templateData.is_enabled ? 1 : 0,
        imagesUrl: [...templateData.imagesUrl.filter((url) => url !== "")],
      },
    };

    try {
      const res = await axios[method](url, productData);
      console.log(res);
      getProduct();
      closeProductModal();

      alert("產品新增成功！");
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  /* 刪除商品邏輯 */
  const deleteProduct = async (id) => {
    try {
      const res = await axios.delete(
        `${API_BASE}/api/${API_PATH}/admin/product/${id}`,
      );
      console.log(res);
      alert("產品刪除成功！");
      closeProductModal();
      getProduct();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      {!isAuth ? (
        <div className="container login">
          <h1>請先登入</h1>
          <form
            className="form-floating"
            onSubmit={(e) => onSubmit(e)}
            noValidate
          >
            <div className="form-floating mb-3">
              <input
                type="email"
                className={`form-control ${submitted && !formData.username ? "is-invalid" : ""}`}
                name="username"
                placeholder="name@example.com"
                onChange={(e) => handleInputChange(e)}
                required
              />
              <label htmlFor="username">Email address</label>
              <div className="invalid-feedback text-start">請輸入帳號</div>
            </div>
            <div className="form-floating mb-3">
              <input
                type="password"
                className={`form-control ${submitted && !formData.password ? "is-invalid" : ""}`}
                name="password"
                placeholder="Password"
                onChange={(e) => handleInputChange(e)}
                required
              />
              <label htmlFor="password">Password</label>
              <div className="invalid-feedback text-start">請輸入密碼</div>
            </div>
            <button type="submit" className="btn btn-primary w-100">
              登入
            </button>
          </form>
        </div>
      ) : (
        <div className="container">
          <div className="text-end my-4">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openProductModal("create", INITIAL_TEMPLATE_DATA)}
            >
              建立新的商品
            </button>
          </div>
          <h2>商品列表</h2>
          <table className="table">
            <thead>
              <tr>
                <th>分類</th>
                <th>商品名稱</th>
                <th>原價</th>
                <th>售價</th>
                <th>是否啟用</th>
                <th>編輯</th>
              </tr>
            </thead>
            <tbody>
              {products.map((item) => (
                <tr key={item.id}>
                  <td>{item.category}</td>
                  <td>{item.title}</td>
                  <td>{item.origin_price}</td>
                  <td>{item.price}</td>
                  <td className={`${item.is_enabled && "text-success"}`}>
                    {item.is_enabled ? "啟用" : "未啟用"}
                  </td>
                  <td>
                    <div className="btn-group">
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => openProductModal("edit", item)}
                      >
                        編輯
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => openProductModal("delete", item)}
                      >
                        刪除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination pagination={pagination} onChangePage={getProduct} />
        </div>
      )}
      {/* 產品 modal */}
      <ProductModal
        modalType={modalType}
        templateData={templateData}
        handleModalImageChange={handleModalImageChange}
        handleModalInputChange={handleModalInputChange}
        handleAddImage={handleAddImage}
        handleDeleteImage={handleDeleteImage}
        deleteProduct={deleteProduct}
        closeProductModal={closeProductModal}
        updateProduct={updateProduct}
        uploadImage={uploadImage}
      />
    </>
  );
}

export default App;
