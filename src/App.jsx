
import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Plus, Trash2, Copy, Save, FileText, Wallet, TrendingUp, Calculator, Home, CheckCircle2, Eye, Pencil, X, Repeat } from "lucide-react";

const STORAGE_KEY = "familiart_sistema_v2";

const money = (value) => {
  const number = Number(value || 0);
  return number.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
};

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

const initialData = {
  clients: [],
  products: [
    { id: uid(), name: "Adesivo Vinil", type: "m2", price: 90 },
    { id: uid(), name: "Banner", type: "m2", price: 80 },
    { id: uid(), name: "Criação de Arte", type: "fixed", price: 50 },
  ],
  quotes: [],
  serviceCosts: [],
  personalExpenses: [],
};

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function Input(props) {
  return <input {...props} className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-slate-500 ${props.className || ""}`} />;
}

function Select(props) {
  return <select {...props} className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-slate-500 ${props.className || ""}`} />;
}

function Textarea(props) {
  return <textarea {...props} className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-slate-500 ${props.className || ""}`} />;
}

function Button({ children, variant = "dark", className = "", ...props }) {
  const base = "inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition active:scale-[.98] disabled:opacity-50";
  const styles = {
    dark: "bg-slate-950 text-white hover:bg-slate-800",
    light: "bg-white text-slate-900 border border-slate-200 hover:bg-slate-50",
    danger: "bg-red-600 text-white hover:bg-red-500",
    green: "bg-emerald-600 text-white hover:bg-emerald-500",
    blue: "bg-blue-600 text-white hover:bg-blue-500",
  };
  return <button {...props} className={`${base} ${styles[variant]} ${className}`}>{children}</button>;
}

function Card({ children, className = "" }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>{children}</div>;
}

function HeaderCard({ icon: Icon, title, value, subtitle }) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-1 text-2xl font-black text-slate-950">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        <div className="rounded-2xl bg-slate-100 p-3"><Icon className="h-6 w-6 text-slate-800" /></div>
      </div>
    </Card>
  );
}

function quoteMessage(q) {
  return `Olá, tudo bem?

Segue seu orçamento:

Cliente: ${q.clientName}
Serviço: ${q.productName}
${q.productType === "m2" ? `Medida: ${q.width} x ${q.height}m
Área: ${Number(q.area || 0).toFixed(2)}m²
` : ""}Quantidade: ${q.qty}
Descrição: ${q.description || "-"}
Valor total: ${money(q.total)}
${q.deadline ? `Prazo: ${q.deadline}
` : ""}
Após aprovação, damos sequência na produção.
FamiliArt Comunicação Visual`;
}

export default function App() {
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState("dashboard");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("familiart_sistema_v1");
    if (saved) {
      try { setData(JSON.parse(saved)); } catch { setData(initialData); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const totals = useMemo(() => {
    const approvedQuotes = data.quotes.filter(q => q.status === "aprovado" || q.status === "entregue");
    const sales = approvedQuotes.reduce((s, q) => s + Number(q.total || 0), 0);
    const costs = data.serviceCosts.reduce((s, c) => s + Number(c.totalCost || 0), 0);
    const personal = data.personalExpenses.reduce((s, e) => s + Number(e.value || 0), 0);
    return { sales, costs, profit: sales - costs, personal, openQuotes: data.quotes.filter(q => q.status === "orcamento").length };
  }, [data]);

  const tabs = [
    ["dashboard", Home, "Início"],
    ["familiart", FileText, "FamiliArt"],
    ["costs", TrendingUp, "Custos e Lucros"],
    ["personal", Wallet, "Financeiro Pessoal"],
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 text-slate-900">
      <div className="mx-auto max-w-7xl px-3 py-4 md:px-6 md:py-8">
        <header className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight md:text-4xl">Sistema FamiliArt</h1>
            <p className="text-sm text-slate-500">Orçamentos, clientes, produtos, custos e financeiro pessoal.</p>
          </div>
          <div className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-bold text-white shadow-lg">V2 • abrir, editar e duplicar</div>
        </header>

        <nav className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-4">
          {tabs.map(([id, Icon, label]) => (
            <button key={id} onClick={() => setTab(id)} className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-bold transition ${tab === id ? "bg-slate-950 text-white shadow-lg" : "bg-white text-slate-700 border border-slate-200"}`}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>

        {toast && <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white shadow-xl">{toast}</div>}

        <motion.main key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          {tab === "dashboard" && <Dashboard data={data} totals={totals} />}
          {tab === "familiart" && <FamiliArt data={data} setData={setData} notify={notify} />}
          {tab === "costs" && <Costs data={data} setData={setData} notify={notify} />}
          {tab === "personal" && <Personal data={data} setData={setData} notify={notify} />}
        </motion.main>
      </div>
    </div>
  );
}

function Dashboard({ data, totals }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-4">
        <HeaderCard icon={FileText} title="Vendas aprovadas" value={money(totals.sales)} subtitle="Pedidos aprovados/entregues" />
        <HeaderCard icon={Calculator} title="Orçamentos abertos" value={totals.openQuotes} subtitle="Aguardando cliente" />
        <HeaderCard icon={TrendingUp} title="Lucro estimado" value={money(totals.profit)} subtitle="Vendas menos custos" />
        <HeaderCard icon={Wallet} title="Gastos pessoais" value={money(totals.personal)} subtitle="Controle separado" />
      </div>
      <Card>
        <h2 className="mb-3 text-lg font-black">Últimos orçamentos</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead><tr className="border-b text-slate-500"><th className="py-2">Cliente</th><th>Descrição</th><th>Status</th><th>Total</th></tr></thead>
            <tbody>
              {data.quotes.slice(-8).reverse().map(q => (
                <tr key={q.id} className="border-b last:border-0"><td className="py-3 font-bold">{q.clientName}</td><td>{q.description}</td><td>{q.status}</td><td className="font-black">{money(q.total)}</td></tr>
              ))}
              {!data.quotes.length && <tr><td className="py-5 text-slate-500" colSpan="4">Nenhum orçamento ainda.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function FamiliArt({ data, setData, notify }) {
  const [section, setSection] = useState("orcamento");
  const [client, setClient] = useState({ name: "", phone: "", address: "", notes: "" });
  const [product, setProduct] = useState({ name: "", type: "m2", price: "" });
  const [quote, setQuote] = useState({ clientId: "", productId: "", width: "", height: "", qty: 1, description: "", status: "orcamento", deadline: "" });
  const [editingId, setEditingId] = useState(null);
  const [openedQuote, setOpenedQuote] = useState(null);
  const [search, setSearch] = useState("");

  const selectedProduct = data.products.find(p => p.id === quote.productId);
  const selectedClient = data.clients.find(c => c.id === quote.clientId);
  const area = Number(quote.width || 0) * Number(quote.height || 0);
  const unit = selectedProduct?.type === "m2" ? area * Number(selectedProduct?.price || 0) : Number(selectedProduct?.price || 0);
  const total = unit * Number(quote.qty || 1);

  const addClient = () => {
    if (!client.name.trim()) return notify("Digite o nome do cliente");
    setData(d => ({ ...d, clients: [...d.clients, { ...client, id: uid() }] }));
    setClient({ name: "", phone: "", address: "", notes: "" });
    notify("Cliente salvo");
  };

  const addProduct = () => {
    if (!product.name.trim() || !product.price) return notify("Preencha produto e valor");
    setData(d => ({ ...d, products: [...d.products, { ...product, id: uid(), price: Number(product.price) }] }));
    setProduct({ name: "", type: "m2", price: "" });
    notify("Produto salvo");
  };

  const resetQuote = () => {
    setEditingId(null);
    setQuote({ clientId: "", productId: "", width: "", height: "", qty: 1, description: "", status: "orcamento", deadline: "" });
  };

  const saveQuote = () => {
    if (!selectedClient || !selectedProduct) return notify("Escolha cliente e produto");
    const item = {
      ...quote,
      id: editingId || uid(),
      clientName: selectedClient.name,
      productName: selectedProduct.name,
      productType: selectedProduct.type,
      productPrice: selectedProduct.price,
      area,
      total,
      createdAt: editingId ? (data.quotes.find(q => q.id === editingId)?.createdAt || new Date().toLocaleDateString("pt-BR")) : new Date().toLocaleDateString("pt-BR"),
      updatedAt: new Date().toLocaleDateString("pt-BR"),
    };

    if (editingId) {
      setData(d => ({ ...d, quotes: d.quotes.map(q => q.id === editingId ? item : q) }));
      notify("Orçamento atualizado");
    } else {
      setData(d => ({ ...d, quotes: [...d.quotes, item] }));
      notify("Orçamento salvo");
    }
    resetQuote();
  };

  const deleteItem = (list, id) => setData(d => ({ ...d, [list]: d[list].filter(i => i.id !== id) }));

  const copyQuote = () => {
    if (!selectedClient || !selectedProduct) return notify("Escolha cliente e produto");
    const temp = {
      ...quote,
      clientName: selectedClient.name,
      productName: selectedProduct.name,
      productType: selectedProduct.type,
      area,
      total
    };
    navigator.clipboard.writeText(quoteMessage(temp));
    notify("Mensagem copiada para WhatsApp");
  };

  const copySavedQuote = (q) => {
    navigator.clipboard.writeText(quoteMessage(q));
    notify("Orçamento copiado para WhatsApp");
  };

  const editQuote = (q) => {
    setEditingId(q.id);
    setQuote({
      clientId: q.clientId,
      productId: q.productId,
      width: q.width || "",
      height: q.height || "",
      qty: q.qty || 1,
      description: q.description || "",
      status: q.status || "orcamento",
      deadline: q.deadline || "",
    });
    setSection("orcamento");
    window.scrollTo({ top: 0, behavior: "smooth" });
    notify("Orçamento aberto para edição");
  };

  const duplicateQuote = (q) => {
    const copy = {
      ...q,
      id: uid(),
      status: "orcamento",
      createdAt: new Date().toLocaleDateString("pt-BR"),
      updatedAt: new Date().toLocaleDateString("pt-BR"),
      description: `${q.description || ""} (cópia)`.trim(),
    };
    setData(d => ({ ...d, quotes: [...d.quotes, copy] }));
    notify("Orçamento duplicado");
  };

  const filteredQuotes = data.quotes.filter(q => `${q.clientName} ${q.productName} ${q.description}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {[["orcamento", "Orçamento"], ["clientes", "Clientes"], ["produtos", "Produtos"]].map(([id, label]) => <Button key={id} variant={section === id ? "dark" : "light"} onClick={() => setSection(id)}>{label}</Button>)}
      </div>

      {section === "orcamento" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <Card>
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-xl font-black">{editingId ? "Editar orçamento" : "Novo orçamento"}</h2>
              {editingId && <Button variant="light" onClick={resetQuote}><X className="h-4 w-4" />Cancelar</Button>}
            </div>
            <div className="grid gap-3">
              <Field label="Cliente"><Select value={quote.clientId} onChange={e => setQuote({ ...quote, clientId: e.target.value })}><option value="">Selecione</option>{data.clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
              <Field label="Produto/serviço"><Select value={quote.productId} onChange={e => setQuote({ ...quote, productId: e.target.value })}><option value="">Selecione</option>{data.products.map(p => <option key={p.id} value={p.id}>{p.name} • {p.type === "m2" ? `${money(p.price)}/m²` : money(p.price)}</option>)}</Select></Field>
              {selectedProduct?.type === "m2" && <div className="grid grid-cols-2 gap-3"><Field label="Largura em metros"><Input type="number" step="0.01" value={quote.width} onChange={e => setQuote({ ...quote, width: e.target.value })} /></Field><Field label="Altura/comprimento em metros"><Input type="number" step="0.01" value={quote.height} onChange={e => setQuote({ ...quote, height: e.target.value })} /></Field></div>}
              <Field label="Quantidade"><Input type="number" min="1" value={quote.qty} onChange={e => setQuote({ ...quote, qty: e.target.value })} /></Field>
              <Field label="Descrição/observação"><Textarea rows="3" value={quote.description} onChange={e => setQuote({ ...quote, description: e.target.value })} placeholder="Ex: adesivo com recorte, instalação inclusa..." /></Field>
              <Field label="Prazo"><Input value={quote.deadline} onChange={e => setQuote({ ...quote, deadline: e.target.value })} placeholder="Ex: 3 dias úteis após aprovação" /></Field>
              <Field label="Status"><Select value={quote.status} onChange={e => setQuote({ ...quote, status: e.target.value })}><option value="orcamento">Orçamento</option><option value="aprovado">Aprovado</option><option value="producao">Produção</option><option value="entregue">Entregue</option></Select></Field>
              <div className="rounded-2xl bg-slate-100 p-4"><p className="text-sm text-slate-500">Total calculado</p><p className="text-3xl font-black">{money(total)}</p>{selectedProduct?.type === "m2" && <p className="text-xs text-slate-500">Área: {area.toFixed(2)} m²</p>}</div>
              <div className="grid grid-cols-2 gap-2"><Button onClick={saveQuote}><Save className="h-4 w-4" />{editingId ? "Atualizar" : "Salvar"}</Button><Button variant="green" onClick={copyQuote}><Copy className="h-4 w-4" />Copiar WhatsApp</Button></div>
            </div>
          </Card>

          <Card>
            <div className="mb-3 flex items-center gap-2"><Search className="h-4 w-4 text-slate-500" /><Input placeholder="Buscar orçamento..." value={search} onChange={e => setSearch(e.target.value)} /></div>
            <div className="space-y-2">
              {filteredQuotes.slice().reverse().map(q => (
                <div key={q.id} className="rounded-2xl border border-slate-200 p-3">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div><p className="font-black">{q.clientName}</p><p className="text-sm text-slate-500">{q.productName} • {q.createdAt}</p><p className="text-sm">{q.description}</p></div>
                      <div className="text-right"><p className="font-black">{money(q.total)}</p><p className="text-xs uppercase text-slate-500">{q.status}</p></div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
                      <Button variant="light" onClick={() => setOpenedQuote(q)}><Eye className="h-4 w-4" />Abrir</Button>
                      <Button variant="blue" onClick={() => editQuote(q)}><Pencil className="h-4 w-4" />Editar</Button>
                      <Button variant="light" onClick={() => duplicateQuote(q)}><Repeat className="h-4 w-4" />Duplicar</Button>
                      <Button variant="green" onClick={() => copySavedQuote(q)}><Copy className="h-4 w-4" />Copiar</Button>
                      <Button variant="danger" onClick={() => deleteItem("quotes", q.id)}><Trash2 className="h-4 w-4" />Excluir</Button>
                    </div>
                  </div>
                </div>
              ))}
              {!filteredQuotes.length && <p className="py-8 text-center text-slate-500">Nenhum orçamento salvo.</p>}
            </div>
          </Card>
        </div>
      )}

      {openedQuote && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-3">
          <div className="max-h-[90vh] w-full max-w-xl overflow-auto rounded-3xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black">Detalhes do orçamento</h2>
              <Button variant="light" onClick={() => setOpenedQuote(null)}><X className="h-4 w-4" /></Button>
            </div>
            <div className="space-y-2 text-sm">
              <p><b>Cliente:</b> {openedQuote.clientName}</p>
              <p><b>Serviço:</b> {openedQuote.productName}</p>
              <p><b>Status:</b> {openedQuote.status}</p>
              {openedQuote.productType === "m2" && <p><b>Medida:</b> {openedQuote.width} x {openedQuote.height}m • {Number(openedQuote.area || 0).toFixed(2)}m²</p>}
              <p><b>Quantidade:</b> {openedQuote.qty}</p>
              <p><b>Descrição:</b> {openedQuote.description || "-"}</p>
              <p><b>Prazo:</b> {openedQuote.deadline || "-"}</p>
              <p className="text-2xl font-black"><b>Total:</b> {money(openedQuote.total)}</p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="green" onClick={() => copySavedQuote(openedQuote)}><Copy className="h-4 w-4" />Copiar WhatsApp</Button>
              <Button variant="blue" onClick={() => { editQuote(openedQuote); setOpenedQuote(null); }}><Pencil className="h-4 w-4" />Editar</Button>
            </div>
          </div>
        </div>
      )}

      {section === "clientes" && <Card><h2 className="mb-4 text-xl font-black">Clientes</h2><div className="grid gap-3 md:grid-cols-2"><Input placeholder="Nome" value={client.name} onChange={e => setClient({ ...client, name: e.target.value })} /><Input placeholder="WhatsApp" value={client.phone} onChange={e => setClient({ ...client, phone: e.target.value })} /><Input placeholder="Endereço" value={client.address} onChange={e => setClient({ ...client, address: e.target.value })} /><Input placeholder="Observações" value={client.notes} onChange={e => setClient({ ...client, notes: e.target.value })} /></div><Button className="mt-3" onClick={addClient}><Plus className="h-4 w-4" />Adicionar cliente</Button><div className="mt-4 grid gap-2 md:grid-cols-2">{data.clients.map(c => <div key={c.id} className="flex items-center justify-between rounded-2xl border border-slate-200 p-3"><div><p className="font-black">{c.name}</p><p className="text-sm text-slate-500">{c.phone}</p></div><Button variant="danger" onClick={() => deleteItem("clients", c.id)}><Trash2 className="h-4 w-4" /></Button></div>)}</div></Card>}

      {section === "produtos" && <Card><h2 className="mb-4 text-xl font-black">Produtos e serviços</h2><div className="grid gap-3 md:grid-cols-3"><Input placeholder="Nome do produto" value={product.name} onChange={e => setProduct({ ...product, name: e.target.value })} /><Select value={product.type} onChange={e => setProduct({ ...product, type: e.target.value })}><option value="m2">Metro quadrado</option><option value="fixed">Valor fixo</option></Select><Input type="number" step="0.01" placeholder="Valor" value={product.price} onChange={e => setProduct({ ...product, price: e.target.value })} /></div><Button className="mt-3" onClick={addProduct}><Plus className="h-4 w-4" />Adicionar produto</Button><div className="mt-4 grid gap-2 md:grid-cols-2">{data.products.map(p => <div key={p.id} className="flex items-center justify-between rounded-2xl border border-slate-200 p-3"><div><p className="font-black">{p.name}</p><p className="text-sm text-slate-500">{p.type === "m2" ? `${money(p.price)} por m²` : money(p.price)}</p></div><Button variant="danger" onClick={() => deleteItem("products", p.id)}><Trash2 className="h-4 w-4" /></Button></div>)}</div></Card>}
    </div>
  );
}

function Costs({ data, setData, notify }) {
  const [form, setForm] = useState({ quoteId: "", print: "", material: "", fuel: "", labor: "", other: "", notes: "" });
  const selectedQuote = data.quotes.find(q => q.id === form.quoteId);
  const totalCost = [form.print, form.material, form.fuel, form.labor, form.other].reduce((s, v) => s + Number(v || 0), 0);
  const profit = Number(selectedQuote?.total || 0) - totalCost;

  const save = () => {
    if (!selectedQuote) return notify("Escolha um pedido/orçamento");
    setData(d => ({ ...d, serviceCosts: [...d.serviceCosts, { ...form, id: uid(), clientName: selectedQuote.clientName, quoteTotal: selectedQuote.total, totalCost, profit, createdAt: new Date().toLocaleDateString("pt-BR") }] }));
    setForm({ quoteId: "", print: "", material: "", fuel: "", labor: "", other: "", notes: "" });
    notify("Custo salvo");
  };

  return <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]"><Card><h2 className="mb-4 text-xl font-black">Custos e Lucros</h2><div className="grid gap-3"><Field label="Pedido/orçamento"><Select value={form.quoteId} onChange={e => setForm({ ...form, quoteId: e.target.value })}><option value="">Selecione</option>{data.quotes.map(q => <option key={q.id} value={q.id}>{q.clientName} • {q.productName} • {money(q.total)}</option>)}</Select></Field><div className="grid grid-cols-2 gap-3"><Input type="number" placeholder="Impressão" value={form.print} onChange={e => setForm({ ...form, print: e.target.value })} /><Input type="number" placeholder="Material" value={form.material} onChange={e => setForm({ ...form, material: e.target.value })} /><Input type="number" placeholder="Gasolina" value={form.fuel} onChange={e => setForm({ ...form, fuel: e.target.value })} /><Input type="number" placeholder="Mão de obra" value={form.labor} onChange={e => setForm({ ...form, labor: e.target.value })} /><Input type="number" placeholder="Outros" value={form.other} onChange={e => setForm({ ...form, other: e.target.value })} /></div><Textarea rows="3" placeholder="Observações" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /><div className="rounded-2xl bg-slate-100 p-4"><p>Custo: <b>{money(totalCost)}</b></p><p>Lucro: <b>{money(profit)}</b></p></div><Button onClick={save}><Save className="h-4 w-4" />Salvar custo</Button></div></Card><Card><h2 className="mb-4 text-xl font-black">Histórico</h2><div className="space-y-2">{data.serviceCosts.slice().reverse().map(c => <div key={c.id} className="rounded-2xl border border-slate-200 p-3"><p className="font-black">{c.clientName}</p><p className="text-sm text-slate-500">Venda {money(c.quoteTotal)} • Custo {money(c.totalCost)}</p><p className="text-lg font-black">Lucro {money(c.profit)}</p></div>)}{!data.serviceCosts.length && <p className="py-8 text-center text-slate-500">Nenhum custo lançado.</p>}</div></Card></div>;
}

function Personal({ data, setData, notify }) {
  const [form, setForm] = useState({ description: "", category: "Casa", type: "saida", value: "", date: new Date().toLocaleDateString("pt-BR") });
  const totalIn = data.personalExpenses.filter(e => e.type === "entrada").reduce((s, e) => s + Number(e.value || 0), 0);
  const totalOut = data.personalExpenses.filter(e => e.type === "saida").reduce((s, e) => s + Number(e.value || 0), 0);
  const save = () => {
    if (!form.description || !form.value) return notify("Preencha descrição e valor");
    setData(d => ({ ...d, personalExpenses: [...d.personalExpenses, { ...form, id: uid(), value: Number(form.value) }] }));
    setForm({ description: "", category: "Casa", type: "saida", value: "", date: new Date().toLocaleDateString("pt-BR") });
    notify("Lançamento salvo");
  };
  const remove = id => setData(d => ({ ...d, personalExpenses: d.personalExpenses.filter(e => e.id !== id) }));

  return <div className="space-y-4"><div className="grid gap-3 md:grid-cols-3"><HeaderCard icon={CheckCircle2} title="Entradas" value={money(totalIn)} /><HeaderCard icon={Wallet} title="Saídas" value={money(totalOut)} /><HeaderCard icon={TrendingUp} title="Saldo" value={money(totalIn - totalOut)} /></div><Card><h2 className="mb-4 text-xl font-black">Financeiro pessoal</h2><div className="grid gap-3 md:grid-cols-5"><Input placeholder="Descrição" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /><Select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option>Casa</option><option>Mercado</option><option>Energia</option><option>Internet</option><option>Cartão</option><option>Dívida</option><option>Outros</option></Select><Select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option value="saida">Saída</option><option value="entrada">Entrada</option></Select><Input type="number" placeholder="Valor" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} /><Button onClick={save}><Plus className="h-4 w-4" />Adicionar</Button></div></Card><Card><div className="space-y-2">{data.personalExpenses.slice().reverse().map(e => <div key={e.id} className="flex items-center justify-between rounded-2xl border border-slate-200 p-3"><div><p className="font-black">{e.description}</p><p className="text-sm text-slate-500">{e.category} • {e.date} • {e.type}</p></div><div className="flex items-center gap-2"><p className="font-black">{money(e.value)}</p><Button variant="danger" onClick={() => remove(e.id)}><Trash2 className="h-4 w-4" /></Button></div></div>)}{!data.personalExpenses.length && <p className="py-8 text-center text-slate-500">Nenhum lançamento pessoal.</p>}</div></Card></div>;
}
