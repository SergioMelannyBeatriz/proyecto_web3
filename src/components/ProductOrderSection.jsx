import React, { useEffect, useMemo, useState } from 'react';
import { Button, Card, Col, Container, Form, InputGroup, Modal, Row, Spinner } from 'react-bootstrap';
import useAuth from '../hooks/useAuth.js';
import { createOrder } from '../services/orderService.js';
import { createProduct, deleteProduct, getProducts, updateProduct } from '../services/productService.js';

const categoryOptions = [
  { value: 'cafes', label: 'Cafés' },
  { value: 'empanadas', label: 'Empanadas' },
  { value: 'masas-dulces', label: 'Masas dulces' },
  { value: 'masas-saladas', label: 'Masas saladas' },
  { value: 'refrescos', label: 'Refrescos' },
];

const defaultImage = 'https://via.placeholder.com/400x300?text=Sin+imagen';
const localImages = import.meta.glob('../assets/*.{png,jpg,jpeg,svg}', { eager: true, as: 'url' });

const normalizeCategory = (value) => {
  if (!value) return '';
  const raw = String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');

  if (raw === 'cafe' || raw === 'cafes') return 'cafes';
  if (raw === 'empanada' || raw === 'empanadas') return 'empanadas';
  if (raw === 'masa-dulce' || raw === 'masadulce' || raw === 'masas-dulces' || raw === 'masasdulces') return 'masas-dulces';
  if (raw === 'masa-salada' || raw === 'masasalada' || raw === 'masas-saladas' || raw === 'masassaladas') return 'masas-saladas';
  if (raw === 'refresco' || raw === 'refrescos') return 'refrescos';

  return raw;
};

const resolveImage = (image) => {
  if (!image) return defaultImage;
  if (/^https?:\/\//i.test(image)) return image;
  const basename = image.split('/').pop();
  const keys = [image, `../assets/${image}`, `../assets/${basename}`, `/${image}`, `/${basename}`];
  for (const key of keys) {
    if (localImages[key]) {
      return localImages[key];
    }
  }
  return defaultImage;
};

const ProductOrderSection = ({ title, category }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminMessage, setAdminMessage] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', image: '', category: category || 'cafes' });

  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      const response = await getProducts();
      const categoryProductList = response.data
        .filter((item) => normalizeCategory(item.category) === normalizeCategory(category))
        .map((item) => ({
          ...item,
          rawImage: item.image || '',
          image: resolveImage(item.image),
          price: Number(item.price ?? item.precio ?? 0),
          name: item.name ?? item.nombre,
          description: item.description ?? item.descripcion,
        }));
      setProducts(categoryProductList);
    } catch (error) {
      setAdminMessage('No se pudieron cargar los productos desde el servidor.');
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [category]);

  const openModal = (product) => {
    setSelectedProduct(product);
    setQuantity(1);
    setMessage('');
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setQuantity(1);
    setMessage('');
  };

  const handleQuantityChange = (value) => {
    const numeric = Number(value);
    setQuantity(Number.isNaN(numeric) || numeric < 1 ? 1 : numeric);
  };

  const incrementQuantity = () => {
    setQuantity((prev) => Math.max(1, prev + 1));
  };

  const decrementQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const subtotal = useMemo(() => {
    if (!selectedProduct) return 0;
    return Number((selectedProduct.price * quantity).toFixed(2));
  }, [selectedProduct, quantity]);

  const handleConfirmOrder = async () => {
    if (!selectedProduct) {
      setMessage('Selecciona un producto.');
      return;
    }
    if (!user) {
      setMessage('Debes iniciar sesión para pedir.');
      return;
    }
    if (quantity < 1) {
      setMessage('La cantidad debe ser al menos 1.');
      return;
    }

    try {
      setIsSubmitting(true);
      await createOrder({
        items: [
          {
            productId: selectedProduct.id,
            quantity,
          },
        ],
      });
      setMessage('Pedido enviado correctamente. Revisa Mis pedidos.');
      setTimeout(() => {
        closeModal();
      }, 900);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error al crear el pedido.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setForm({ name: '', description: '', price: '', image: '', category: category || 'cafes' });
    setAdminMessage('');
  };

  const handleAdminInputChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProduct = async (event) => {
    event.preventDefault();
    setAdminMessage('');

    const parsedPrice = Number(form.price);
    if (!form.name.trim() || !form.description.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0 || !form.category.trim()) {
      setAdminMessage('Nombre, descripción, precio válido y categoría son obligatorios.');
      return;
    }

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: parsedPrice,
        image: form.image.trim() || '',
        category: normalizeCategory(form.category),
        active: true,
        deleted: false,
      };

      console.log('CREANDO PRODUCTO:', payload);
      console.log('TOKEN:', localStorage.getItem('authToken'));

      if (editingProduct) {
        const response = await updateProduct(editingProduct.id, payload);
        console.log('RESPUESTA UPDATE:', response);
        setAdminMessage('Producto actualizado correctamente.');
      } else {
        const response = await createProduct(payload);
        console.log('RESPUESTA CREATE:', response);
        setAdminMessage('Producto creado correctamente.');
      }

      resetForm();
      await loadProducts();
    } catch (error) {
      console.error('ERROR CREATE:', error.response?.data || error);
      setAdminMessage(error.response?.data?.message || 'Error al guardar el producto.');
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      image: product.rawImage || '',
      category: product.category || category,
    });
    setAdminMessage('Editando producto. Cambia los datos y presiona Guardar.');
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm('¿Eliminar este producto? Se marcará como eliminado sin borrar físicamente.')) {
      return;
    }

    try {
      await deleteProduct(product.id);
      await loadProducts();
      setAdminMessage('Producto eliminado correctamente.');
    } catch (error) {
      setAdminMessage(error.response?.data?.message || 'Error al eliminar el producto.');
    }
  };

  return (
    <Container className="my-5">
      <h1 className="mb-4 text-center" style={{ fontFamily: "'Dancing Script', cursive" }}>
        {title}
      </h1>

      {isAdmin && (
        <Card className="mb-4 shadow-sm">
          <Card.Body>
            <h4 className="mb-3">Administrar productos</h4>
            <Form onSubmit={handleSaveProduct}>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Nombre</Form.Label>
                    <Form.Control
                      name="name"
                      value={form.name}
                      onChange={handleAdminInputChange}
                      placeholder="Nombre del producto"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Categoría</Form.Label>
                    <Form.Select name="category" value={form.category} onChange={handleAdminInputChange}>
                      <option value="">Selecciona una categoría</option>
                      {categoryOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Descripción</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      name="description"
                      value={form.description}
                      onChange={handleAdminInputChange}
                      placeholder="Descripción del producto"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Precio</Form.Label>
                    <Form.Control
                      name="price"
                      type="number"
                      step="0.01"
                      value={form.price}
                      onChange={handleAdminInputChange}
                      placeholder="Precio en Bs"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Imagen (URL)</Form.Label>
                    <Form.Control
                      name="image"
                      value={form.image}
                      onChange={handleAdminInputChange}
                      placeholder="https://..."
                    />
                  </Form.Group>
                </Col>
              </Row>
              <div className="mt-3 d-flex gap-2 flex-wrap">
                <Button variant="warning" type="submit">
                  {editingProduct ? 'Guardar cambios' : 'Crear producto'}
                </Button>
                <Button variant="outline-secondary" type="button" onClick={resetForm}>
                  Limpiar
                </Button>
              </div>
              {adminMessage && <p className="mt-3 text-info">{adminMessage}</p>}
            </Form>
          </Card.Body>
        </Card>
      )}

      {loadingProducts ? (
        <div className="text-center py-5">
          <Spinner animation="border" />
        </div>
      ) : (
        <Row xs={1} sm={2} md={3} lg={4} className="g-4">
          {products.length === 0 ? (
            <Col>
              <Card className="shadow-sm border-0 p-4 text-center">
                <Card.Body>
                  <Card.Text>No hay productos disponibles en esta categoría.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ) : (
            products.map((product) => (
              <Col key={product.id}>
                <Card className="h-100 shadow-sm border-0">
                  <Card.Img variant="top" src={product.image || defaultImage} alt={product.name} />
                  <Card.Body className="d-flex flex-column">
                    <Card.Title>{product.name}</Card.Title>
                    <Card.Text className="text-muted flex-grow-1">{product.description}</Card.Text>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <strong className="text-primary">Bs {Number(product.price).toFixed(2)}</strong>
                      <Button variant="warning" size="sm" onClick={() => openModal(product)}>
                        Hacer pedido
                      </Button>
                    </div>
                    {isAdmin && (
                      <div className="d-flex gap-2">
                        <Button variant="outline-primary" size="sm" onClick={() => handleEditProduct(product)}>
                          Modificar
                        </Button>
                        <Button variant="outline-danger" size="sm" onClick={() => handleDeleteProduct(product)}>
                          Eliminar
                        </Button>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            ))
          )}
        </Row>
      )}

      <Modal show={Boolean(selectedProduct)} onHide={closeModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Hacer pedido</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedProduct && (
            <>
              <h5>{selectedProduct.name}</h5>
              <p className="text-muted">Precio unitario: Bs {Number(selectedProduct.price).toFixed(2)}</p>
              <Form.Label>Cantidad</Form.Label>
              <InputGroup className="mb-3">
                <Button variant="outline-secondary" onClick={decrementQuantity}>
                  -
                </Button>
                <Form.Control
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => handleQuantityChange(e.target.value)}
                />
                <Button variant="outline-secondary" onClick={incrementQuantity}>
                  +
                </Button>
              </InputGroup>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span>Subtotal</span>
                <strong>Bs {subtotal.toFixed(2)}</strong>
              </div>
              {message && <p className="text-danger">{message}</p>}
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button variant="warning" onClick={handleConfirmOrder} disabled={isSubmitting}>
            Confirmar pedido
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ProductOrderSection;
