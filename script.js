document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const inicioEl = document.querySelector('#inicio-tab');
        if (inicioEl) new bootstrap.Tab(inicioEl).show();
    }
});


const btnAssineJa = document.getElementById('btnAssineJa');
if (btnAssineJa) {
    btnAssineJa.addEventListener('click', function(e) {
        e.preventDefault();
        showTab('#box-tab');
    });
}

document.querySelectorAll('a.btn').forEach(botao => {
    if (botao.textContent && botao.textContent.trim().toLowerCase() === 'assine o plano') {
        botao.addEventListener('click', function(e) {
            e.preventDefault();
            showTab('#box-tab');
        });
    }
});

 function showTab(selector) {
    const el = document.querySelector(selector);
    if (el) new bootstrap.Tab(el).show();
}

function abrirProduto(secao) {
  // Abre a aba de produtos
  const produtoTab = new bootstrap.Tab(document.getElementById("produto-tab"));
  produtoTab.show();

  // Espera a aba carregar e rola suavemente até a seção desejada
  setTimeout(() => {
    const alvo = document.getElementById(secao);
    if (alvo) {
      alvo.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, 400);
}


const toggle = document.getElementById('darkModeToggle');
const bodyEl = document.body;
if (toggle) {
    if (localStorage.getItem('dark-mode') === 'true') {
        bodyEl.classList.add('dark-mode');
        toggle.textContent = '☀';
    }

    toggle.addEventListener('click', () => {
        bodyEl.classList.toggle('dark-mode');
        const isDark = bodyEl.classList.contains('dark-mode');
        toggle.textContent = isDark ? '☀' : '🌙';
        localStorage.setItem('dark-mode', isDark);
    });
}

const btnTopo = document.getElementById('btnTopo');
window.addEventListener('scroll', function() {
    if (!btnTopo) return;
    if (document.documentElement.scrollTop > 300) {
        btnTopo.style.display = 'block';
    } else {
        btnTopo.style.display = 'none';
    }
});
if (btnTopo) btnTopo.addEventListener('click', function() { window.scrollTo({ top: 0, behavior: 'smooth' }); });

const btnVoltarInicio = document.getElementById('btnVoltarInicio');
document.querySelectorAll('button[data-bs-toggle="tab"]').forEach(tab => {
    tab.addEventListener('shown.bs.tab', function(event) {
        const activeTabId = event.target.getAttribute('id');
        if (btnVoltarInicio) {
            btnVoltarInicio.style.display = (activeTabId === 'inicio-tab') ? 'none' : 'block';
        }
    });
});
if (btnVoltarInicio) {
    btnVoltarInicio.addEventListener('click', function() {
        showTab('#inicio-tab');
    });
}

(function(){
    const STORAGE_KEY = 'pethappy_cart_v1';
    let cart = [];

    function loadCart(){
        try{
            const raw = localStorage.getItem(STORAGE_KEY);
            cart = raw ? JSON.parse(raw) : [];
        } catch(e) { cart = []; }
    }

    function saveCart(){
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    }

    function makeId(title, idx){
        return title.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '_' + idx;
    }

    function renderCart(){
        const container = document.getElementById('cart-container');
        if (!container) return;

        if (cart.length === 0){
            container.innerHTML = '<p class="text-muted">Seu carrinho está vazio.</p>';
            return;
        }

        const list = document.createElement('div');
        list.className = 'list-group';

        let total = 0;
        cart.forEach(item => {
            const subtotal = (item.price || 0) * (item.qty || 1);
            total += subtotal;

            const row = document.createElement('div');
            row.className = 'list-group-item d-flex justify-content-between align-items-center';
            row.innerHTML = `
                <div class="d-flex align-items-center gap-3">
                    ${item.img ? `<img src="${escapeHtml(item.img)}" alt="thumb" style="width:56px;height:56px;object-fit:cover;border-radius:6px;">` : ''}
                    <div>
                        <div class="fw-bold">${escapeHtml(item.title)}</div>
                        <div class="small text-muted">Valor unitário: ${formatCurrency(item.price || 0)}</div>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <button class="btn btn-sm btn-outline-secondary cart-decrease" data-id="${item.id}">-</button>
                    <span class="badge bg-light text-dark">${item.qty}</span>
                    <button class="btn btn-sm btn-outline-secondary cart-increase" data-id="${item.id}">+</button>
                    <div class="ms-2 text-nowrap fw-bold">${formatCurrency(subtotal)}</div>
                    <button class="btn btn-sm btn-danger ms-2 cart-remove" data-id="${item.id}">Remover</button>
                </div>
            `;
            list.appendChild(row);
        });

        const footer = document.createElement('div');
        footer.className = 'mt-3 d-flex justify-content-end';
        footer.innerHTML = `<div class="fw-bold">Total: ${formatCurrency(total)}</div>`;

        container.innerHTML = '';
        container.appendChild(list);
        container.appendChild(footer);
    }

    function formatCurrency(value){
        return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    function parsePriceFromProduct(product){
        if (!product) return 0;
        if (product.price && typeof product.price === 'number') return product.price;
        if (product.rawTitle){
            const m = product.rawTitle.match(/R\$\s*([0-9.,]+)/);
            if (m) return parseFloat(m[1].replace(/\./g,'').replace(',', '.'));
        }
        return 0;
    }

    function escapeHtml(s){
        if (!s) return '';
        return s.replace(/[&<>"']/g, function(c){
            return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c];
        });
    }

    function addItem(product){
        const existing = cart.find(i => i.id === product.id);
        if (existing){
            existing.qty += 1;
        } else {
            const price = (typeof product.price === 'number') ? product.price : parsePriceFromProduct(product) ;
            cart.push(Object.assign({}, product, {qty: 1, price: price || 0}));
        }
        saveCart();
        renderCart();
    }

    function removeItem(id){
        cart = cart.filter(i => i.id !== id);
        saveCart();
        renderCart();
    }

    function changeQty(id, delta){
        const it = cart.find(i => i.id === id);
        if (!it) return;
        it.qty += delta;
        if (it.qty <= 0) removeItem(id);
        else { saveCart(); renderCart(); }
    }

    function attachDelegation(){
        let pendingProduct = null;
        document.addEventListener('click', function(e){
            const target = e.target.closest('a.btn');
            if (!target) return;
            if (target.textContent && target.textContent.trim().toLowerCase() === 'adicionar no carrinho'){
                e.preventDefault();

                const cardBody = target.closest('.card-body');
                if (!cardBody) return;

                const titleEl = cardBody.querySelector('.card-title');
                const descEl = cardBody.querySelector('.card-text');
                const imgEl = cardBody.closest('.card') ? cardBody.closest('.card').querySelector('img') : null;

                const rawTitle = (titleEl ? titleEl.textContent.trim() : 'Produto').replace(/\s+$/,'');
                const desc = descEl ? descEl.textContent.trim() : '';
                const img = imgEl ? imgEl.getAttribute('src') : '';

                const cardEl = target.closest('.card');
                let price = null;
                if (cardEl && cardEl.dataset && cardEl.dataset.price) price = parseFloat(cardEl.dataset.price);
                if (!price && titleEl){
                    const maybe = titleEl.textContent.match(/R\$\s*([0-9.,]+)/);
                    if (maybe) price = parseFloat(maybe[1].replace(/\./g,'').replace(',', '.'));
                }

                const sameCount = (cart.filter(c=>c.rawTitle === rawTitle).length) + 1;
                const id = makeId(rawTitle, sameCount);

                pendingProduct = { id, title: rawTitle + ' #' + sameCount, rawTitle, desc, img, price };

                document.getElementById('itemInfoImg').src = img || '';
                document.getElementById('itemInfoNome').textContent = rawTitle;
                document.getElementById('itemInfoDesc').textContent = desc;
                document.getElementById('itemInfoPreco').textContent = formatCurrency(price || 0);
                document.getElementById('itemInfoCor').textContent = 'Única';
                const modal = new bootstrap.Modal(document.getElementById('itemInfoModal'));
                modal.show();
            }
        });


        document.body.addEventListener('click', function(e) {
            const btn = e.target.closest('#confirmAddToCartBtn');
            if (!btn) return;
            if (pendingProduct) {
                addItem(pendingProduct);
                pendingProduct = null;
            }
            // Fecha o modal sempre
            const modalEl = document.getElementById('itemInfoModal');
            const modal = bootstrap.Modal.getInstance(modalEl);
            if (modal) modal.hide();
        });

        document.getElementById('cart-container')?.addEventListener('click', function(e){
            const inc = e.target.closest('.cart-increase');
            const dec = e.target.closest('.cart-decrease');
            const rem = e.target.closest('.cart-remove');
            if (inc){
                const id = inc.getAttribute('data-id');
                changeQty(id, +1);
            } else if (dec){
                const id = dec.getAttribute('data-id');
                changeQty(id, -1);
            } else if (rem){
                const id = rem.getAttribute('data-id');
                removeItem(id);
            }
        });
    }

    function attachControls(){
        const clearBtn = document.getElementById('clear-cart');
        const checkoutBtn = document.getElementById('checkout');
        if (clearBtn) clearBtn.addEventListener('click', function(){ cart = []; saveCart(); renderCart(); });
        if (checkoutBtn) checkoutBtn.addEventListener('click', function(){
            if (cart.length === 0) return alert('Seu carrinho está vazio.');
            showCheckoutModal();
        });
    }

    function renameDuplicateTitles(){
        const titles = Array.from(document.querySelectorAll('.card .card-title'));
        const counts = {};
        titles.forEach(el => {
            const raw = el.textContent.trim();
            counts[raw] = (counts[raw] || 0) + 1;
            const n = counts[raw];
            if (n > 1 || titles.filter(t=>t.textContent.trim()===raw).length>1){
                el.textContent = raw + ' ' + n;
            } else {
                el.textContent = raw;
            }
        });
    }

    function propagatePrices(){
        const produtoTab = document.querySelector('#produto-tab-pane');
        if (!produtoTab) return;
        const cards = produtoTab.querySelectorAll('.card');
        cards.forEach(card => {
            const body = card.querySelector('.card-body');
            if (!body) return;
            const title = body.querySelector('.card-title');
            if (title) {
                const existing = body.querySelector('.produto-preco');
                if (!existing) {
                    const priceDiv = document.createElement('div');
                    priceDiv.className = 'produto-preco fw-bold text-success';
                    priceDiv.style.fontSize = '1.1em';
                    priceDiv.textContent = 'R$ 30,00';
                    title.insertAdjacentElement('afterend', priceDiv);
                }
            }
            try { card.dataset.price = '30'; } catch(e){}
            const btn = body.querySelector('a.btn');
            if (btn && (btn.textContent || '').trim().toLowerCase().includes('adicionar')) {
                btn.dataset.price = '30';
            }
        });
    }

    function showCheckoutModal(){
        const modalBody = document.getElementById('checkoutModalBody');
        if (!modalBody) return;
        if (cart.length === 0){
            modalBody.innerHTML = '<p>Seu carrinho está vazio.</p>';
        } else {
            let html = '<div class="list-group">';
            let total = 0;
            cart.forEach(item => {
                const subtotal = (item.price || 0) * (item.qty || 1);
                total += subtotal;
                html += `\n<div class="list-group-item d-flex justify-content-between align-items-center">\n  <div>\n    
                <div class="fw-bold">${escapeHtml(item.title)}</div>\n    
                <div class="small text-muted">Qtd: ${item.qty} — ${formatCurrency(item.price || 0)} un.</div>\n  </div>\n  
                <div class="fw-bold">${formatCurrency(subtotal)}</div>\n</div>`;
            });
            html += `</div><div class="mt-3 text-end fw-bold">Total: ${formatCurrency(total)}</div>`;
            html += `<hr/><div class="mt-3"><h5>Dados para entrega</h5>
            <div class="mb-2">
            <input class="form-control" id="checkoutNome" placeholder="Nome"></div>
            <div class="mb-2">
            <input class="form-control" id="checkoutEmail" placeholder="Email"></div>
            <div class="mb-2">
            <input class="form-control" id="checkoutEndereco" placeholder="Endereço"></div></div>`;
            modalBody.innerHTML = html;
        }
        const modalEl = document.getElementById('checkoutModal');
        const modal = new bootstrap.Modal(modalEl);
        modal.show();

        const confirmBtn = document.getElementById('confirmPurchase');
        if (confirmBtn) {
            confirmBtn.onclick = function(){
                const nome = document.getElementById('checkoutNome')?.value || '';
                if (!nome) return alert('Por favor insira seu nome.');
                cart = [];
                saveCart();
                renderCart();
                modal.hide();
                alert('Compra confirmada! Obrigado, ' + nome + '.');
            };
        }
    }

    renameDuplicateTitles();
    loadCart();
    renderCart();
    propagatePrices();
    attachDelegation();
    attachControls();

    window._pethappy_cart = {
        get: () => cart,
        add: addItem,
        remove: removeItem
    };
})();

window.abrirProduto = abrirProduto;


function setupModals() {
    
    const modalPetCadastro = document.getElementById('petCadastroModal');
    const modalPreferencias = document.getElementById('preferenciasModal');
    
    if (!modalPetCadastro || !modalPreferencias) {
        console.error('Modais não encontrados!');
        return;
    }

    const petCadastroModal = new bootstrap.Modal(modalPetCadastro);
    const preferenciasModal = new bootstrap.Modal(modalPreferencias);

    const botoesAssinar = document.querySelectorAll('.btn-assinar');
    console.log('Botões de assinar encontrados:', botoesAssinar.length);
    let planoSelecionado = '';
    
    botoesAssinar.forEach(botao => {
        console.log('Adicionando listener ao botão:', botao.textContent.trim());
        botao.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('Botão clicado:', this.textContent.trim());
            planoSelecionado = this.textContent.trim();
            petCadastroModal.show();
        });
    });

    document.querySelectorAll('input[name="condicaoEspecial"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const tipoCondicao = document.getElementById('tipoCondicao');
            tipoCondicao.style.display = this.value === 'sim' ? 'block' : 'none';
            if (this.value === 'nao') {
                document.getElementById('selectTipoCondicao').value = '';
            }
        });
    });

    const btnAvancar = document.getElementById('btnAvancarPreferencias');
    console.log('Botão Avançar encontrado:', btnAvancar);
    
    btnAvancar.addEventListener('click', function() {
        console.log('Botão Avançar clicado');
        const form = document.getElementById('formCadastroPet');
        if (!form.checkValidity()) {
            console.log('Formulário inválido');
            form.classList.add('was-validated');
            return;
        }
        
        const temCondicao = document.querySelector('input[name="condicaoEspecial"]:checked').value === 'sim';
        if (temCondicao && !document.getElementById('selectTipoCondicao').value) {
            alert('Por favor, selecione o tipo de condição especial.');
            return;
        }

        petCadastroModal.hide();
        preferenciasModal.show();
    });
    document.getElementById('btnConfirmarAssinatura').addEventListener('click', function() {
        const form = document.getElementById('formPreferencias');
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        const dadosAssinatura = {
            plano: planoSelecionado,
            pet: {
                nome: document.getElementById('nomePet').value,
                idade: document.getElementById('idadePet').value,
                altura: document.getElementById('alturaPet').value,
                peso: document.getElementById('pesoPet').value,
                sexo: document.getElementById('sexoPet').value,
                raca: document.getElementById('racaPet').value,
                cor: document.getElementById('corPet').value,
                condicaoEspecial: document.querySelector('input[name="condicaoEspecial"]:checked').value,
                tipoCondicao: document.getElementById('selectTipoCondicao').value
            },
            preferencias: {
                corPreferida: document.getElementById('corPreferida').value,
                marcaFavorita: document.getElementById('marcaFavorita').value,
                estiloRoupa: document.getElementById('estiloRoupa').value,
                restricoes: document.getElementById('restricoes').value
            }
        };

        console.log('Dados da assinatura:', dadosAssinatura);
        
        const preco = planoSelecionado.includes('PLUS') ? 49.99 :
                     planoSelecionado.includes('PREMIUM') ? 79.99 :
                     planoSelecionado.includes('VIP') ? 99.99 : 0;
        
        const planoItem = {
            id: 'plano_' + Date.now(),
            title: planoSelecionado,
            desc: `Plano para: ${dadosAssinatura.pet.nome}`,
            price: preco,
            qty: 1,
            rawTitle: planoSelecionado
        };
        
        if (window._pethappy_cart) {
            window._pethappy_cart.add(planoItem);
        }
        
        preferenciasModal.hide();
        
        document.getElementById('formCadastroPet').reset();
        document.getElementById('formPreferencias').reset();
        document.getElementById('tipoCondicao').style.display = 'none';
        
        alert(`Assinatura do ${planoSelecionado} realizada com sucesso! O plano foi adicionado ao seu carrinho.`);
        document.querySelector('#carrinho-tab').click();
    });
};
function initializeModals() {
    console.log('Inicializando modais...');
    
    if (typeof bootstrap === 'undefined') {
        console.error('Bootstrap não foi carregado!');
        return;
    }
    
    const modalPetCadastro = document.getElementById('petCadastroModal');
    const modalPreferencias = document.getElementById('preferenciasModal');
    
    if (!modalPetCadastro || !modalPreferencias) {
        console.error('Modais não encontrados!');
        return;
    }

    const petCadastroModal = new bootstrap.Modal(modalPetCadastro);
    const preferenciasModal = new bootstrap.Modal(modalPreferencias);

    const botoesAssinar = document.querySelectorAll('.btn-assinar');
    console.log('Botões de assinar encontrados:', botoesAssinar.length);

    let planoSelecionado = '';

    botoesAssinar.forEach(botao => {
        console.log('Configurando botão:', botao.textContent.trim());
        botao.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            planoSelecionado = this.textContent.trim();
            console.log('Plano selecionado:', planoSelecionado);
            petCadastroModal.show();
        });
    });

    document.querySelectorAll('input[name="condicaoEspecial"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const tipoCondicao = document.getElementById('tipoCondicao');
            tipoCondicao.style.display = this.value === 'sim' ? 'block' : 'none';
            if (this.value === 'nao') {
                document.getElementById('selectTipoCondicao').value = '';
            }
        });
    });

    const btnAvancar = document.getElementById('btnAvancarPreferencias');
    console.log('Configurando botão Avançar');
    
    btnAvancar.addEventListener('click', function() {
        console.log('Botão Avançar clicado');
        const form = document.getElementById('formCadastroPet');
        if (!form.checkValidity()) {
            console.log('Formulário inválido');
            form.classList.add('was-validated');
            return;
        }
        
        const temCondicao = document.querySelector('input[name="condicaoEspecial"]:checked').value === 'sim';
        if (temCondicao && !document.getElementById('selectTipoCondicao').value) {
            alert('Por favor, selecione o tipo de condição especial.');
            return;
        }

        petCadastroModal.hide();
        preferenciasModal.show();
    });

    const btnConfirmar = document.getElementById('btnConfirmarAssinatura');
    console.log('Configurando botão Confirmar');

    btnConfirmar.addEventListener('click', function() {
        console.log('Botão Confirmar clicado');
        const form = document.getElementById('formPreferencias');
        if (!form.checkValidity()) {
            console.log('Formulário de preferências inválido');
            form.classList.add('was-validated');
            return;
        }

        const dadosAssinatura = {
            plano: planoSelecionado,
            pet: {
                nome: document.getElementById('nomePet').value,
                idade: document.getElementById('idadePet').value,
                altura: document.getElementById('alturaPet').value,
                peso: document.getElementById('pesoPet').value,
                sexo: document.getElementById('sexoPet').value,
                raca: document.getElementById('racaPet').value,
                cor: document.getElementById('corPet').value,
                condicaoEspecial: document.querySelector('input[name="condicaoEspecial"]:checked').value,
                tipoCondicao: document.getElementById('selectTipoCondicao').value
            },
            preferencias: {
                corPreferida: document.getElementById('corPreferida').value,
                marcaFavorita: document.getElementById('marcaFavorita').value,
                estiloRoupa: document.getElementById('estiloRoupa').value,
                restricoes: document.getElementById('restricoes').value
            }
        };

        console.log('Dados da assinatura:', dadosAssinatura);
        
        preferenciasModal.hide();
        
        document.getElementById('formCadastroPet').reset();
        document.getElementById('formPreferencias').reset();
        document.getElementById('tipoCondicao').style.display = 'none';
        
        alert(`Assinatura do ${planoSelecionado} realizada com sucesso! Em breve você receberá as instruções por email. Bem-vindo à família PetHappy!`);
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeModals);
} else {
    initializeModals();
}

