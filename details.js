const API_URL = 'https://diwserver.vps.webdock.cloud/products';

const detailContainer = document.querySelector('#product-detail');
const detailMessage = document.querySelector('#detail-message');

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

function showError(message) {
  detailMessage.textContent = message;
  detailMessage.classList.add('is-error');
  detailMessage.hidden = false;
  detailContainer.setAttribute('aria-busy', 'false');
}

function renderProduct(product) {
  detailContainer.replaceChildren();

  const imagePanel = document.createElement('div');
  imagePanel.className = 'detail-image-panel';
  const imageUrl = safeImageUrl(product.image);

  if (imageUrl) {
    const image = document.createElement('img');
    image.src = imageUrl;
    image.alt = product.title ? `Imagem de ${product.title}` : 'Imagem do produto';
    imagePanel.append(image);
  } else {
    const noImage = document.createElement('span');
    noImage.className = 'no-image';
    noImage.textContent = 'Imagem indisponível';
    imagePanel.append(noImage);
  }

  const info = document.createElement('section');
  info.className = 'detail-info';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = product.articleType || product.category || 'PRODUTO';

  const title = document.createElement('h1');
  title.textContent = product.title || 'Produto sem título';

  const price = document.createElement('p');
  price.className = 'detail-price';
  price.textContent = formatPrice(product.price);

  const divider = document.createElement('div');
  divider.className = 'detail-divider';

  const descriptionLabel = document.createElement('h2');
  descriptionLabel.textContent = 'Descrição';

  const description = document.createElement('p');
  description.className = 'detail-description';
  description.textContent = product.description || 'A API não forneceu uma descrição para este produto.';

  const note = document.createElement('p');
  note.className = 'detail-note';
  note.textContent = 'Informações consultadas no catálogo do projeto.';

  info.append(eyebrow, title, price, divider, descriptionLabel, description, note);
  detailContainer.append(imagePanel, info);
  detailContainer.setAttribute('aria-busy', 'false');
}

async function loadProduct() {
  const id = new URLSearchParams(window.location.search).get('id');

  if (!id) {
    showError('Nenhum produto foi selecionado. Volte ao catálogo e escolha um item.');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`);
    if (!response.ok) throw new Error(`A API respondeu com status ${response.status}.`);

    const payload = await response.json();
    const product = payload.product || payload.data?.product || payload.data || payload;

    if (!product || !product.id) throw new Error('O produto solicitado não foi encontrado.');
    document.title = `${product.title || 'Produto'} | Mundo das Chuteiras`;
    renderProduct(product);
  } catch (error) {
    console.error('Não foi possível carregar o produto:', error);
    showError('Não foi possível carregar este produto. Ele pode não estar mais disponível na API.');
  }
}

loadProduct();
