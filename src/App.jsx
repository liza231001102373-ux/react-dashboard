import { useState, useEffect } from "react";

import {
  Search,
  Plus,
  Trash2,
  ShoppingBag,
  DollarSign,
  Users,
  Package,
  TrendingUp,
  CalendarDays,
  Filter,
  LayoutDashboard,
  Bell,
  Download,
  X
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import { Button, Chip } from "@mui/material";

import "./App.css";

const today = new Date();

const dateOffset = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split("T")[0];
};

const initialOrders = [
  {
    id: 1,
    customer: "Rahul Sharma",
    product: "iPhone 16",
    category: "Electronics",
    amount: 75000,
    date: dateOffset(0),
    status: "Completed"
  },
  {
    id: 2,
    customer: "Priya Das",
    product: "Nike Shoes",
    category: "Fashion",
    amount: 4500,
    date: dateOffset(1),
    status: "Processing"
  },
  {
    id: 3,
    customer: "Amit Roy",
    product: "Laptop",
    category: "Electronics",
    amount: 65000,
    date: dateOffset(2),
    status: "Pending"
  },
  {
    id: 4,
    customer: "Sneha Paul",
    product: "Handbag",
    category: "Fashion",
    amount: 3500,
    date: dateOffset(3),
    status: "Completed"
  },
  {
    id: 5,
    customer: "Arjun Singh",
    product: "Headphones",
    category: "Electronics",
    amount: 2500,
    date: dateOffset(4),
    status: "Cancelled"
  },
  {
    id: 6,
    customer: "Riya Sen",
    product: "Watch",
    category: "Accessories",
    amount: 5000,
    date: dateOffset(5),
    status: "Completed"
  },
  {
    id: 7,
    customer: "Ankit Das",
    product: "Smartphone",
    category: "Electronics",
    amount: 22000,
    date: dateOffset(6),
    status: "Processing"
  }
];

const COLORS = [
  "#16a34a",
  "#6366f1",
  "#f59e0b",
  "#ef4444"
];

function App() {

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem("dashboardOrders");
      return saved ? JSON.parse(saved) : initialOrders;
    } catch {
      return initialOrders;
    }
  });

  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");

  const [categoryFilter, setCategoryFilter] = useState("All");

  const [fromDate, setFromDate] = useState("");

  const [toDate, setToDate] = useState("");

  const [form, setForm] = useState({
    customer: "",
    product: "",
    category: "Electronics",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    status: "Pending"
  });

  useEffect(() => {
    localStorage.setItem(
      "dashboardOrders",
      JSON.stringify(orders)
    );
  }, [orders]);

  // FILTER ORDERS

  const filteredOrders = orders.filter((order) => {

    const matchesSearch =
      order.customer.toLowerCase().includes(search.toLowerCase()) ||
      order.product.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || order.status === statusFilter;

    const matchesCategory =
      categoryFilter === "All" || order.category === categoryFilter;

    const matchesFrom =
      !fromDate || order.date >= fromDate;

    const matchesTo =
      !toDate || order.date <= toDate;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesCategory &&
      matchesFrom &&
      matchesTo
    );
  });

  // DASHBOARD CALCULATIONS

  const revenue = orders
    .filter(order => order.status !== "Cancelled")
    .reduce((sum, order) => sum + Number(order.amount), 0);

  const totalSales = orders.filter(
    order => order.status !== "Cancelled"
  ).length;

  const totalOrders = orders.length;

  const customers = new Set(
    orders.map(order => order.customer.toLowerCase())
  ).size;

  // ADD ORDER

  const addOrder = (e) => {

    e.preventDefault();

    if (
      !form.customer.trim() ||
      !form.product.trim() ||
      !form.amount ||
      Number(form.amount) <= 0 ||
      !form.date
    ) {
      alert("Please enter valid order details!");
      return;
    }

    const newOrder = {
      ...form,
      id: Date.now(),
      amount: Number(form.amount)
    };

    setOrders(prev => [newOrder, ...prev]);

    setForm({
      customer: "",
      product: "",
      category: "Electronics",
      amount: "",
      date: new Date().toISOString().split("T")[0],
      status: "Pending"
    });

    setShowForm(false);

  };

  // DELETE ORDER

  const deleteOrder = (id) => {

    if (window.confirm("Are you sure you want to delete this order?")) {
      setOrders(prev => prev.filter(order => order.id !== id));
    }

  };

  // PIE CHART DATA

  const pieData = [
    {
      name: "Completed",
      value: orders.filter(o => o.status === "Completed").length
    },
    {
      name: "Processing",
      value: orders.filter(o => o.status === "Processing").length
    },
    {
      name: "Pending",
      value: orders.filter(o => o.status === "Pending").length
    },
    {
      name: "Cancelled",
      value: orders.filter(o => o.status === "Cancelled").length
    }
  ];

  // LINE CHART DATA

  const lineData = Array.from({ length: 7 }, (_, index) => {

    const date = dateOffset(6 - index);

    const dayOrders = orders.filter(order => order.date === date);

    const sales = dayOrders.filter(
      order => order.status !== "Cancelled"
    );

    return {
      date: new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      }),

      revenue: sales.reduce(
        (sum, order) => sum + Number(order.amount), 0
      ),

      sales: sales.length
    };

  });

  // EXPORT CSV

  const exportCSV = () => {

    const headers = [
      "ID",
      "Customer",
      "Product",
      "Category",
      "Amount",
      "Date",
      "Status"
    ];

    const rows = filteredOrders.map(order => [
      order.id,
      order.customer,
      order.product,
      order.category,
      order.amount,
      order.date,
      order.status
    ]);

    const csv = [
      headers,
      ...rows
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "orders-report.csv";
    link.click();

    URL.revokeObjectURL(url);

  };

  const formatMoney = (amount) =>
    "₹" + Number(amount).toLocaleString("en-IN");

  return (

    <div className="dashboard">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <ShoppingBag />
          </div>
          <h2>Orderly<span>.</span></h2>
        </div>

        <div className="menu-label">MENU</div>

        <div className="menu-item active">
          <LayoutDashboard size={20} />
          Dashboard
        </div>

        <div className="menu-item">
          <ShoppingBag size={20} />
          Orders
        </div>

        <div className="menu-item">
          <Users size={20} />
          Customers
        </div>

        <div className="menu-item">
          <TrendingUp size={20} />
          Analytics
        </div>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">A</div>
            <div>
              <h4>Admin User</h4>
              <p>Administrator</p>
            </div>
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOPBAR */}

        <header className="topbar">

          <div>
            <h2>Dashboard Overview</h2>
            <p>Welcome back! Here's your business summary.</p>
          </div>

          <div className="top-actions">

            <button className="icon-button">
              <Bell size={20} />
            </button>

            <div className="top-avatar">A</div>

          </div>

        </header>

        {/* PAGE TITLE */}

        <section className="page-heading">

          <div>
            <h1>Business Dashboard</h1>
            <p>Track your sales and manage your orders.</p>
          </div>

          <Button
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={() => setShowForm(!showForm)}
            className="add-button"
          >
            Add New Order
          </Button>

        </section>

        {/* ADD ORDER FORM */}

        {showForm && (

          <section className="form-card">

            <div className="form-heading">
              <h2>Add New Order</h2>

              <button onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={addOrder} className="order-form">

              <input
                type="text"
                placeholder="Customer Name"
                value={form.customer}
                onChange={e => setForm({
                  ...form,
                  customer: e.target.value
                })}
                required
              />

              <input
                type="text"
                placeholder="Product Name"
                value={form.product}
                onChange={e => setForm({
                  ...form,
                  product: e.target.value
                })}
                required
              />

              <select
                value={form.category}
                onChange={e => setForm({
                  ...form,
                  category: e.target.value
                })}
              >
                <option>Electronics</option>
                <option>Fashion</option>
                <option>Accessories</option>
                <option>Home</option>
                <option>Other</option>
              </select>

              <input
                type="number"
                placeholder="Amount (₹)"
                min="1"
                value={form.amount}
                onChange={e => setForm({
                  ...form,
                  amount: e.target.value
                })}
                required
              />

              <input
                type="date"
                value={form.date}
                onChange={e => setForm({
                  ...form,
                  date: e.target.value
                })}
                required
              />

              <select
                value={form.status}
                onChange={e => setForm({
                  ...form,
                  status: e.target.value
                })}
              >
                <option>Pending</option>
                <option>Processing</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>

              <button type="submit" className="submit-button">
                <Plus size={18} /> Save Order
              </button>

            </form>

          </section>

        )}

        {/* STATISTICS CARDS */}

        <section className="stats-grid">

          <div className="stat-card purple">
            <div className="stat-top">
              <span>Total Revenue</span>
              <div className="stat-icon"><DollarSign /></div>
            </div>

            <h2>{formatMoney(revenue)}</h2>
            <p>From non-cancelled orders</p>
          </div>

          <div className="stat-card blue">
            <div className="stat-top">
              <span>Total Sales</span>
              <div className="stat-icon"><TrendingUp /></div>
            </div>

            <h2>{totalSales}</h2>
            <p>Non-cancelled orders</p>
          </div>

          <div className="stat-card orange">
            <div className="stat-top">
              <span>Total Orders</span>
              <div className="stat-icon"><Package /></div>
            </div>

            <h2>{totalOrders}</h2>
            <p>All orders received</p>
          </div>

          <div className="stat-card green">
            <div className="stat-top">
              <span>Customers</span>
              <div className="stat-icon"><Users /></div>
            </div>

            <h2>{customers}</h2>
            <p>Unique customers</p>
          </div>

        </section>

        {/* CHARTS */}

        <section className="charts-grid">

          <div className="chart-card">

            <div className="card-heading">
              <div>
                <h3>Revenue & Sales Trend</h3>
                <p>Last 7 days performance</p>
              </div>
              <TrendingUp color="#6366f1" />
            </div>

            <ResponsiveContainer width="100%" height={280}>

              <LineChart data={lineData}>

                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="date" />

                <YAxis />

                <Tooltip
                  formatter={(value, name) => [
                    name === "revenue" ? formatMoney(value) : value,
                    name === "revenue" ? "Revenue" : "Sales"
                  ]}
                />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />

                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />

              </LineChart>

            </ResponsiveContainer>

            <div className="chart-legend">
              <span className="legend-purple">Revenue</span>
              <span className="legend-blue">Sales</span>
            </div>

          </div>

          <div className="chart-card">

            <div className="card-heading">
              <div>
                <h3>Order Status</h3>
                <p>Order distribution</p>
              </div>
              <Filter color="#6366f1" />
            </div>

            <ResponsiveContainer width="100%" height={280}>

              <PieChart>

                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={90}
                  innerRadius={55}
                  paddingAngle={4}
                >

                  {pieData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  ))}

                </Pie>

                <Tooltip />
                <Legend verticalAlign="bottom" />

              </PieChart>

            </ResponsiveContainer>

          </div>

        </section>

        {/* RECENT ORDERS */}

        <section className="orders-card">

          <div className="orders-heading">

            <div>
              <h3>Recent Orders</h3>
              <p>Manage and track your orders</p>
            </div>

            <Button
              variant="outlined"
              startIcon={<Download size={17} />}
              onClick={exportCSV}
            >
              Export CSV
            </Button>

          </div>

          {/* FILTERS */}

          <div className="filters">

            <div className="search-box">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search customer or product..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <input
              type="date"
              value={fromDate}
              onChange={e => setFromDate(e.target.value)}
              title="From date"
            />

            <input
              type="date"
              value={toDate}
              onChange={e => setToDate(e.target.value)}
              title="To date"
            />

            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option>Electronics</option>
              <option>Fashion</option>
              <option>Accessories</option>
              <option>Home</option>
              <option>Other</option>
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option>Completed</option>
              <option>Processing</option>
              <option>Pending</option>
              <option>Cancelled</option>
            </select>

            <button
              className="reset-button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
                setCategoryFilter("All");
                setFromDate("");
                setToDate("");
              }}
            >
              Reset
            </button>

          </div>

          {/* TABLE */}

          <div className="table-container">

            <table>

              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {filteredOrders.map(order => (

                  <tr key={order.id}>

                    <td>
                      <div className="customer-cell">
                        <div className="customer-avatar">
                          {order.customer.charAt(0).toUpperCase()}
                        </div>
                        {order.customer}
                      </div>
                    </td>

                    <td>{order.product}</td>

                    <td>{order.category}</td>

                    <td>{order.date}</td>

                    <td className="amount">
                      {formatMoney(order.amount)}
                    </td>

                    <td>
                      <Chip
                        label={order.status}
                        size="small"
                        className={`status-chip ${order.status.toLowerCase()}`}
                      />
                    </td>

                    <td>
                      <button
                        className="delete-button"
                        onClick={() => deleteOrder(order.id)}
                        title="Delete Order"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>

                  </tr>

                ))}

                {filteredOrders.length === 0 && (

                  <tr>
                    <td colSpan="7" className="no-data">
                      No orders found.
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

          <div className="table-footer">
            Showing {filteredOrders.length} of {orders.length} orders
          </div>

        </section>

        <footer className="footer">
          © 2026 Orderly Dashboard. All Rights Reserved.
        </footer>

      </main>

    </div>

  );

}

export default App;