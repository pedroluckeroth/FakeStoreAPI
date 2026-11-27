const API_URL = 'https://diwserver.vps.webdock.cloud/products';

const productGrid = document.querySelector('#products');
const resultCount = document.querySelector('#result-count');
const catalogMessage = document.querySelector('#catalog-message');
const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#search-input');
const categoryFilter = document.querySelector('#category-filter');
const clearFiltersButton = document.querySelector('#clear-filters');

let allProducts = [];

function getProductList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.products)) return payload.products;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.products)) return payload.data.products;
  return [];
}

function getCategory(product) {
  return product.articleType || product.category || 'Sem categoria';
}

function formatPrice(value) {
  const price = Number(value);
  if (!Number.isFinite(price)) return 'Preço não informado';

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(price);
}

function safeImageUrl(value) {
  if (!value) return '';

  try {
    const url = new URL(value, window.location.href);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function showMessage(message, isError = false) {
  catalogMessage.textContent = message;
  catalogMessage.classList.toggle('is-error', isError);
  catalogMessage.hidden = false;
}

function hideMessage() {
  catalogMessage.hidden = true;
  catalogMessage.textContent = '';
  catalogMessage.classList.remove('is-error');
}

function createProductCard(product) {
  const item = document.createElement('article');
  item.className = 'product-card';

  const link = document.createElement('a');
  link.className = 'product-card-link';
  link.href = `detalhes.html?id=${encodeURIComponent(product.id)}`;
  link.setAttribute('aria-label', `Ver detalhes de ${product.title || 'produto'}`);

  const imageArea = document.createElement('div');
  imageArea.className = 'product-image';

  const imageUrl = safeImageUrl(product.image);
  if (imageUrl) {
    const image = document.createElement('img');
    image.src = imageUrl;
    image.alt = product.title ? `Imagem de ${product.title}` : 'Imagem do produto';
    image.loading = 'lazy';
    imageArea.append(image);
  } else {
    const noImage = document.createElement('span');
    noImage.className = 'no-image';
    noImage.textContent = 'Imagem indisponível';
    imageArea.append(noImage);
  }

  const info = document.createElement('div');
  info.className = 'product-info';

  const category = document.createElement('span');
  category.className = 'product-category';
  category.textContent = getCategory(product);

  const title = document.createElement('h3');
  title.className = 'product-title';
  title.textContent = product.title || 'Produto sem título';

  const footer = document.createElement('div');
  footer.className = 'product-card-footer';

  const price = document.createElement('strong');
  price.className = 'product-price';
  price.textContent = formatPrice(product.price);

  const detail = document.createElement('span');
  detail.className = 'product-detail-link';
  detail.textContent = 'Ver produto ↗';

  footer.append(price, detail);
  info.append(category, title, footer);
  link.append(imageArea, info);
  item.append(link);

  return item;
}

function populateCategories(products) {
  const categories = [...new Set(products.map(getCategory))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'pt-BR'));

  categoryFilter.replaceChildren(new Option('Todas', ''));
  categories.forEach(category => {
    categoryFilter.add(new Option(category, category));
  });
}

function renderProducts() {
  const query = searchInput.value.trim().toLocaleLowerCase('pt-BR');
  const selectedCategory = categoryFilter.value;

  const filteredProducts = allProducts.filter(product => {
    const searchableText = [product.title, product.description, getCategory(product)]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('pt-BR');

    const matchesSearch = !query || searchableText.includes(query);
    const matchesCategory = !selectedCategory || getCategory(product) === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  productGrid.replaceChildren(...filteredProducts.map(createProductCard));
  resultCount.textContent = `${filteredProducts.length} ${filteredProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}`;
  clearFiltersButton.hidden = !query && !selectedCategory;

  if (filteredProducts.length === 0) {
    showMessage(allProducts.length
      ? 'Nenhum produto corresponde aos filtros selecionados.'
      : 'O catálogo não retornou produtos.');
  } else {
    hideMessage();
  }
}

async function loadProducts() {
  productGrid.setAttribute('aria-busy', 'true');

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`A API respondeu com status ${response.status}.`);

    const payload = await response.json();
    allProducts = getProductList(payload);

    if (!allProducts.length) {
      resultCount.textContent = 'Catálogo sem produtos';
      showMessage('A API respondeu, mas não retornou uma lista de produtos.', true);
      return;
    }

    populateCategories(allProducts);
    renderProducts();
  } catch (error) {
    console.error('Não foi possível carregar o catálogo:', error);
    resultCount.textContent = 'Catálogo indisponível';
    showMessage('Não foi possível carregar os produtos. Verifique sua conexão e tente atualizar a página.', true);
  } finally {
    productGrid.setAttribute('aria-busy', 'false');
  }
}

searchForm.addEventListener('submit', event => {
  event.preventDefault();
  renderProducts();
});

searchInput.addEventListener('input', renderProducts);
categoryFilter.addEventListener('change', renderProducts);

clearFiltersButton.addEventListener('click', () => {
  searchInput.value = '';
  categoryFilter.value = '';
  renderProducts();
  searchInput.focus();
});

function setupGallery() {
  const slides = [...document.querySelectorAll('.gallery-slide')];
  const previousButton = document.querySelector('#gallery-prev');
  const nextButton = document.querySelector('#gallery-next');
  const position = document.querySelector('#gallery-position');

  if (!slides.length || !previousButton || !nextButton || !position) return;

  let activeIndex = 0;

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
    });
    position.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  }

  previousButton.addEventListener('click', () => showSlide(activeIndex - 1));
  nextButton.addEventListener('click', () => showSlide(activeIndex + 1));
  showSlide(0);
}

function setupArchiveGallery() {
  const viewport = document.querySelector('#archive-viewport');
  const previousButton = document.querySelector('#archive-prev');
  const nextButton = document.querySelector('#archive-next');

  if (!viewport || !previousButton || !nextButton) return;

  function scrollByPage(direction) {
    const firstItem = viewport.querySelector('.archive-item');
    const gap = 16;
    const amount = firstItem ? (firstItem.getBoundingClientRect().width + gap) * 3 : viewport.clientWidth * 0.8;
    viewport.scrollBy({ left: amount * direction, behavior: 'smooth' });
  }

  previousButton.addEventListener('click', () => scrollByPage(-1));
  nextButton.addEventListener('click', () => scrollByPage(1));
}

setupGallery();
setupArchiveGallery();
loadProducts();
