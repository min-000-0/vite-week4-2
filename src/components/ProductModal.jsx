function ProductModal({
  modalType,
  templateData,
  handleModalImageChange,
  handleModalInputChange,
  handleAddImage,
  handleDeleteImage,
  deleteProduct,
  closeProductModal,
  updateProduct,
  uploadImage,
}) {
  return (
    <div
      className="modal fade"
      id="productModal"
      tabIndex="-1"
      aria-labelledby="productModalLabel"
      aria-hidden="true"
    >
      <div className="modal-dialog modal-xl">
        <div className="modal-content">
          <div
            className={`modal-header bg-${modalType === "delete" ? "danger" : "dark"} text-white `}
          >
            <h5 className="modal-title" id="productModalLabel">
              <span>
                {modalType === "delete"
                  ? "刪除"
                  : modalType === "edit"
                    ? "編輯"
                    : "新增"}
                商品
              </span>
            </h5>
          </div>
          <div className="modal-body text-start">
            {modalType === "delete" ? (
              <p className="fs-4">
                確定要刪除
                <span className="text-danger">{templateData.title}</span>
                嗎？
              </p>
            ) : (
              <div className="row">
                {/* 左側圖片資訊 */}
                <div className="col-sm-4 mb-4 mb-sm-0">
                  {/* 主圖 */}
                  <>
                    {/* 輸入框 */}
                    <div className="mb-3">
                      <label htmlFor="fileUpload" className="form-label">
                        上傳圖片
                      </label>
                      <input
                        className="form-control"
                        type="file"
                        name="fileUpload"
                        id="fileUpload"
                        accept=".jpg,.jpeg,.png"
                        onChange={(e) => uploadImage(e)}
                      />
                    </div>
                    <div className="form-floating mb-3">
                      <input
                        id="floatingInput"
                        name="imageUrl"
                        type="text"
                        className="form-control"
                        placeholder="請輸入圖片連結"
                        value={templateData.imageUrl}
                        onChange={(e) => handleModalInputChange(e)}
                      />
                      <label htmlFor="floatingInput">圖片連結</label>
                    </div>
                    {/* 圖片 */}
                    {templateData.imageUrl && (
                      <img
                        className="img-fluid mb-3"
                        src={templateData.imageUrl}
                        alt="主商品圖"
                      />
                    )}
                  </>
                  {/* 副圖、按鈕 */}
                  <>
                    {/* 副圖 */}
                    {templateData.imagesUrl.map((url, index) => (
                      <div key={index} className=" mb-2">
                        <input
                          type="text"
                          className="form-control"
                          placeholder={`圖片網址${index + 1}`}
                          value={url}
                          onChange={(e) =>
                            handleModalImageChange(index, e.target.value)
                          }
                        />
                        {url && (
                          <img
                            className="img-fluid"
                            src={url}
                            alt={`副圖${index + 1}`}
                          />
                        )}
                      </div>
                    ))}
                    {/* 新增按鈕 */}
                    {templateData.imagesUrl.length < 5 &&
                      templateData.imagesUrl[
                        templateData.imagesUrl.length - 1
                      ] !== "" && (
                        <button
                          type="button"
                          className="btn btn-outline-primary w-100 mb-2 mb-lg-3"
                          onClick={() => handleAddImage()}
                        >
                          新增圖片
                        </button>
                      )}

                    {/* 刪除按鈕 */}
                    {templateData.imagesUrl.length >= 1 && (
                      <button
                        type="button"
                        className="btn btn-outline-danger w-100"
                        onClick={() => handleDeleteImage()}
                      >
                        刪除圖片
                      </button>
                    )}
                  </>
                </div>

                {/* 右側詳細資訊 */}
                <div className="col-sm-8">
                  {/* 標題 */}
                  <div className="mb-3">
                    <label htmlFor="title" className="form-label">
                      標題
                    </label>
                    <input
                      id="title"
                      name="title"
                      type="text"
                      className="form-control"
                      placeholder="請輸入標題"
                      value={templateData.title}
                      onChange={(e) => handleModalInputChange(e)}
                    />
                  </div>
                  <div className="row row-cols-1 row-cols-sm-2">
                    {/* 分類 */}
                    <div className="col">
                      <div className="mb-3">
                        <label htmlFor="category" className="form-label">
                          分類
                        </label>
                        <input
                          id="category"
                          name="category"
                          type="text"
                          className="form-control"
                          placeholder="請輸入分類"
                          value={templateData.category}
                          onChange={(e) => handleModalInputChange(e)}
                        />
                      </div>
                    </div>
                    {/* 單位 */}
                    <div className="col">
                      <div className="mb-3">
                        <label htmlFor="unit" className="form-label">
                          單位
                        </label>
                        <input
                          id="unit"
                          name="unit"
                          type="text"
                          className="form-control"
                          placeholder="請輸入單位"
                          value={templateData.unit}
                          onChange={(e) => handleModalInputChange(e)}
                        />
                      </div>
                    </div>
                    {/* 原價 */}
                    <div className="col">
                      <div className="mb-3">
                        <label htmlFor="origin_price" className="form-label">
                          原價
                        </label>
                        <input
                          id="origin_price"
                          name="origin_price"
                          type="text"
                          className="form-control"
                          placeholder="請輸入原價"
                          value={templateData.origin_price}
                          onChange={(e) => handleModalInputChange(e)}
                        />
                      </div>
                    </div>
                    {/* 售價 */}
                    <div className="col">
                      <div className="mb-3">
                        <label htmlFor="price" className="form-label">
                          售價
                        </label>
                        <input
                          id="price"
                          name="price"
                          type="text"
                          className="form-control"
                          placeholder="請輸入售價"
                          value={templateData.price}
                          onChange={(e) => handleModalInputChange(e)}
                        />
                      </div>
                    </div>
                  </div>
                  <hr />
                  {/* 描述 */}
                  <div className="mb-3">
                    <label htmlFor="description" className="form-label">
                      描述
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      className="form-control"
                      placeholder="請輸入商品描述"
                      value={templateData.description}
                      onChange={(e) => handleModalInputChange(e)}
                    ></textarea>
                  </div>
                  {/* 內容 */}
                  <div className="mb-3">
                    <label htmlFor="content" className="form-label">
                      內容
                    </label>
                    <textarea
                      id="content"
                      name="content"
                      className="form-control"
                      placeholder="請輸入說明內容"
                      value={templateData.content}
                      onChange={(e) => handleModalInputChange(e)}
                    ></textarea>
                  </div>
                  <hr />
                  {/* 啟用 */}
                  <div className="form-check">
                    <input
                      type="checkbox"
                      name="is_enabled"
                      id="is_enabled"
                      className="form-check-input"
                      checked={templateData.is_enabled}
                      onChange={(e) => handleModalInputChange(e)}
                    />
                    <label htmlFor="is_enabled" className="form-check-label">
                      是否啟用
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="modal-footer">
            {modalType === "delete" ? (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => deleteProduct(templateData.id)}
              >
                刪除
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => updateProduct(templateData.id)}
                >
                  確認
                </button>
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={() => {
                    closeProductModal();
                  }}
                >
                  取消
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductModal;
