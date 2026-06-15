import React, { useState, useEffect } from 'react';
import { 
  Leaf, 
  Database, 
  Users, 
  Building2, 
  ShoppingBag, 
  Truck, 
  UserCheck, 
  User, 
  Plus, 
  Trash2, 
  Edit3, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  MapPin, 
  FileCode, 
  Terminal, 
  Play, 
  RefreshCw, 
  ExternalLink,
  ChevronRight,
  Heart,
  PlusCircle,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Donor, NGO, FoodDonation, DeliveryAgent, Delivery, Recipient, Dependent, SQLReportResult } from './types';

// Source code resources for Java Tab
const JAVA_SOURCES = {
  sql: `-- ==========================================
-- MySQL SCHEMA (phpyMyAdmin Compatible)
-- ==========================================
CREATE DATABASE IF NOT EXISTS food_waste_db;
USE food_waste_db;

CREATE TABLE DONOR (
  donor_id INT PRIMARY KEY AUTO_INCREMENT,
  donor_name VARCHAR(100),
  donor_type VARCHAR(50),
  phone VARCHAR(15),
  email VARCHAR(100),
  street VARCHAR(100),
  city VARCHAR(50),
  state VARCHAR(50),
  pincode VARCHAR(10)
);

CREATE TABLE NGO (
  ngo_id INT PRIMARY KEY AUTO_INCREMENT,
  ngo_name VARCHAR(100),
  phone VARCHAR(15),
  email VARCHAR(100),
  street VARCHAR(100),
  city VARCHAR(50),
  state VARCHAR(50),
  pincode VARCHAR(10)
);

CREATE TABLE FOOD_DONATION (
  donation_id INT PRIMARY KEY AUTO_INCREMENT,
  donor_id INT,
  ngo_id INT,
  food_name VARCHAR(100),
  quantity DECIMAL(10,2),
  unit VARCHAR(20),
  prepared_on DATETIME,
  expiry_datetime DATETIME,
  status VARCHAR(30),
  notes TEXT,
  FOREIGN KEY (donor_id) REFERENCES DONOR(donor_id),
  FOREIGN KEY (ngo_id) REFERENCES NGO(ngo_id)
);`,
  jdbc: `package util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {
    private static final String URL = "jdbc:mysql://localhost:3306/food_waste_db";
    private static final String USERNAME = "root";
    private static final String PASSWORD = "";
    
    public static Connection getConnection() throws SQLException {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            e.printStackTrace();
        }
        return DriverManager.getConnection(URL, username, password);
    }
}`,
  donationDAO: `package dao;

import model.FoodDonation;
import util.DBConnection;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class FoodDonationDAO {
    // Required SQL Reports Query: Available Food
    public List<FoodDonation> getAvailableFood() {
        List<FoodDonation> list = new ArrayList<>();
        String sql = "SELECT donation_id, food_name, quantity, unit, expiry_datetime " +
                     "FROM FOOD_DONATION WHERE status='Available'";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                FoodDonation fd = new FoodDonation();
                fd.setDonationId(rs.getInt("donation_id"));
                fd.setFoodName(rs.getString("food_name"));
                fd.setQuantity(rs.getDouble("quantity"));
                fd.setUnit(rs.getString("unit"));
                fd.setExpiryDatetime(rs.getTimestamp("expiry_datetime"));
                list.add(fd);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }`
};

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'simulation' | 'sql-portal' | 'java-explorer'>('simulation');
  const [simRole, setSimRole] = useState<'admin' | 'donor' | 'ngo' | 'agent'>('admin');

  // Main Database State Model (synced from express API)
  const [globalDonors, setGlobalDonors] = useState<Donor[]>([]);
  const [globalNgos, setGlobalNgos] = useState<NGO[]>([]);
  const [globalDonations, setGlobalDonations] = useState<FoodDonation[]>([]);
  const [globalAgents, setGlobalAgents] = useState<DeliveryAgent[]>([]);
  const [globalDeliveries, setGlobalDeliveries] = useState<Delivery[]>([]);
  const [globalRecipients, setGlobalRecipients] = useState<Recipient[]>([]);
  const [globalDependents, setGlobalDependents] = useState<Dependent[]>([]);

  // Auth Simulation Credentials
  const [currentUser, setCurrentUser] = useState<any>({ name: 'System Administrator', role: 'admin' });
  const [authEmail, setAuthEmail] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authLicense, setAuthLicense] = useState('');
  const [authError, setAuthError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // New Registration State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regStreet, setRegStreet] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regState, setRegState] = useState('');
  const [regPincode, setRegPincode] = useState('');
  const [regDonorType, setRegDonorType] = useState('Restaurant');

  // Interactive SQL portal State
  const [selectedSQLReport, setSelectedSQLReport] = useState<number>(0);
  const [customSQLQuery, setCustomSQLQuery] = useState('');
  const [sqlResult, setSqlResult] = useState<SQLReportResult | null>(null);
  const [sqlError, setSqlError] = useState('');
  const [sqlLoading, setSqlLoading] = useState(false);

  // Java Tab Active File
  const [javaFileIndex, setJavaFileIndex] = useState<'sql' | 'jdbc' | 'donationDAO'>('sql');

  // CRUD Overlay / Modals / Fields
  const [adminCrudSubTab, setAdminCrudSubTab] = useState<'donors' | 'ngos' | 'donations' | 'agents' | 'deliveries' | 'recipients' | 'dependents'>('donors');
  const [showAddModal, setShowAddModal] = useState(false);
  const [crudPayload, setCrudPayload] = useState<any>({});
  const [crudEditId, setCrudEditId] = useState<number | null>(null);

  // Donor Module Local States
  const [newFoodName, setNewFoodName] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [newUnit, setNewUnit] = useState('kg');
  const [newPreparedOn, setNewPreparedOn] = useState(() => {
    return new Date().toISOString().substring(0, 16);
  });
  const [newExpiry, setNewExpiry] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 12);
    return d.toISOString().substring(0, 16);
  });
  const [newNotes, setNewNotes] = useState('');
  const [donorSuccessMsg, setDonorSuccessMsg] = useState('');

  // SQL Query Reference Presets
  const SQL_PRESETS = [
    {
      title: "1. Available Food Surplus List",
      desc: "Lists all raw food quantities tagged 'Available' for immediate pickup by local charities.",
      query: `SELECT donation_id, food_name, quantity, \nunit, expiry_datetime \nFROM FOOD_DONATION \nWHERE status='Available';`
    },
    {
      title: "2. Total Weight Donated By Donor",
      desc: "Computes aggregated volumes donated across each distinct restaurant or supermarket source.",
      query: `SELECT d.donor_name, \nSUM(fd.quantity) AS total_quantity \nFROM DONOR d \nJOIN FOOD_DONATION fd \nON d.donor_id=fd.donor_id \nGROUP BY d.donor_name;`
    },
    {
      title: "3. Delivery Logistics Schedule",
      desc: "Joins routing schedules, showing assigned courier agents, target NGOs, item titles, and dispatch states.",
      query: `SELECT del.delivery_id, \nda.agent_name, \nn.ngo_name, \nfd.food_name, \ndel.status \nFROM DELIVERY del \nJOIN DELIVERY_AGENT da \nON del.agent_id=da.agent_id \nJOIN FOOD_DONATION fd \nON del.donation_id=fd.donation_id \nJOIN NGO n \nON fd.ngo_id=n.ngo_id;`
    },
    {
      title: "4. Top NGO Food Intake Leader",
      desc: "Locates the specific non-profit client receiving the highest aggregate quantity volume of food.",
      query: `SELECT n.ngo_name, \nSUM(fd.quantity) total_quantity \nFROM NGO n \nJOIN FOOD_DONATION fd \nON n.ngo_id=fd.ngo_id \nGROUP BY n.ngo_name \nORDER BY total_quantity DESC \nLIMIT 1;`
    },
    {
      title: "5. Beneficiaries Dependents Tally",
      desc: "Executes an outer join to calculate total family heads/dependents registered per recipient node.",
      query: `SELECT r.recipient_name, \nCOUNT(d.dep_name) AS no_of_dependents \nFROM RECIPIENT r \nLEFT JOIN DEPENDENT d \nON r.recipient_id=d.recipient_id \nGROUP BY r.recipient_name;`
    }
  ];

  // Fetch Database tables initially, and set defaults
  const reloadData = async () => {
    try {
      const [rDonors, rNgos, rDonations, rAgents, rDeliveries, rRecipients, rDependents] = await Promise.all([
        fetch('/api/donors').then(r => r.json()),
        fetch('/api/ngos').then(r => r.json()),
        fetch('/api/donations').then(r => r.json()),
        fetch('/api/agents').then(r => r.json()),
        fetch('/api/deliveries').then(r => r.json()),
        fetch('/api/recipients').then(r => r.json()),
        fetch('/api/dependents').then(r => r.json())
      ]);

      setGlobalDonors(rDonors);
      setGlobalNgos(rNgos);
      setGlobalDonations(rDonations);
      setGlobalAgents(rAgents);
      setGlobalDeliveries(rDeliveries);
      setGlobalRecipients(rRecipients);
      setGlobalDependents(rDependents);
    } catch (e) {
      console.warn("Failed fetching updated state from server", e);
    }
  };

  useEffect(() => {
    reloadData();
  }, []);

  // Update simulator role user when simRole changes
  useEffect(() => {
    setAuthEmail('');
    setAuthPhone('');
    setAuthLicense('');
    setAuthError('');
    setIsRegistering(false);

    if (simRole === 'admin') {
      setCurrentUser({ name: 'System Administrator', role: 'admin' });
    } else {
      setCurrentUser(null); // Force log in simulation for realism
    }
  }, [simRole]);

  // Handle SQL Sandbox Pre-populate
  useEffect(() => {
    setCustomSQLQuery(SQL_PRESETS[selectedSQLReport].query);
    setSqlResult(null);
    setSqlError('');
  }, [selectedSQLReport]);

  // Execute Mock Server SQL Query
  const handleExecuteSQL = async () => {
    setSqlLoading(true);
    setSqlError('');
    setSqlResult(null);
    try {
      const res = await fetch('/api/sql-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql: customSQLQuery })
      });
      const data = await res.json();
      if (res.ok) {
        setSqlResult(data);
      } else {
        setSqlError(data.error || 'Unknown database evaluation failure.');
      }
    } catch {
      setSqlError('Network error connecting to SQL evaluator server.');
    } finally {
      setSqlLoading(false);
    }
  };

  // Mock Authentication Login Handler
  const handleSimLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const idValue = simRole === 'agent' ? authLicense : authEmail;
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: simRole,
          identifier: idValue,
          phone: authPhone
        })
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
      } else {
        setAuthError(data.message || 'Verification failed. Try again.');
      }
    } catch {
      setAuthError('Connection error during mock login validation.');
    }
  };

  // Registration handler
  const handleSimRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: simRole,
          name: regName,
          email: regEmail,
          phone: regPhone,
          street: regStreet,
          city: regCity,
          state: regState,
          pincode: regPincode,
          donorType: regDonorType
        })
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        reloadData();
      } else {
        setAuthError(data.message || 'Registration failed.');
      }
    } catch {
      setAuthError('Connection error during mock registration.');
    }
  };

  // Donor Donation Creation Handler
  const handleAddNewDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFoodName || !newQuantity) {
      alert("Please configure name and weight amount.");
      return;
    }
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          donor_id: currentUser.donor_id,
          food_name: newFoodName,
          quantity: newQuantity,
          unit: newUnit,
          prepared_on: newPreparedOn,
          expiry_datetime: newExpiry,
          notes: newNotes,
          status: 'Available'
        })
      });
      if (res.ok) {
        setNewFoodName('');
        setNewQuantity('');
        setNewNotes('');
        setDonorSuccessMsg("Food surplus registered successfully! Available now on the local NGO Grid registry.");
        reloadData();
        setTimeout(() => setDonorSuccessMsg(''), 6000);
      }
    } catch {
      alert("Error logging donation.");
    }
  };

  // NGO Accept donation handler
  const handleNGOAcceptDonation = async (donationId: number) => {
    try {
      const res = await fetch(`/api/donations/${donationId}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ngo_id: currentUser.ngo_id })
      });
      if (res.ok) {
        reloadData();
      } else {
        const errorData = await res.json();
        alert(errorData.message || "Failed to claim Donation.");
      }
    } catch {
      alert("Server connection failed claim.");
    }
  };

  // Agent Dispatch Workflow Handlers
  const handleAgentDeliveryWorkflow = async (deliveryId: number, nextStatus: 'Picked Up' | 'Delivered') => {
    try {
      const res = await fetch(`/api/deliveries/${deliveryId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        reloadData();
      }
    } catch {
      alert("Error updating transit coordinate logs.");
    }
  };

  // --- ADMIN ADMIN CRUD WRAPPER ACTIONS ---
  const triggerDelete = async (sub: string, id: number) => {
    if (!confirm(`Are you sure you want to delete this record?`)) return;
    try {
      const url = `/api/${sub}/${id}`;
      const res = await fetch(url, { method: 'DELETE' });
      if (res.ok) reloadData();
    } catch {
      alert("Failed removal.");
    }
  };

  const openAddModal = () => {
    setCrudEditId(null);
    setCrudPayload({});
    setShowAddModal(true);
  };

  const openEditModal = (obj: any, keyIdName: string) => {
    setCrudEditId(obj[keyIdName]);
    setCrudPayload(obj);
    setShowAddModal(true);
  };

  const saveCrudRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const endpoint = `/api/${adminCrudSubTab}`;
      const isEdit = crudEditId !== null;
      const url = isEdit ? `${endpoint}/${crudEditId}` : endpoint;
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(crudPayload)
      });
      if (res.ok) {
        setShowAddModal(false);
        reloadData();
      } else {
        alert("Server validation error on structural variables entry.");
      }
    } catch {
      alert("Failed saving record. Connection error.");
    }
  };

  // KPIs
  const totalDonorsCount = globalDonors.length;
  const totalNgosCount = globalNgos.length;
  const totalDonationsCount = globalDonations.length;
  const totalDeliveriesCount = globalDeliveries.length;
  const availableFoodCount = globalDonations.filter(f => f.status === 'Available').length;
  const deliveredFoodCount = globalDonations.filter(f => f.status === 'Delivered').length;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800 antialiased font-sans">
      
      {/* 1. BRAND HEADER NAVBAR */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-6 py-4 shadow-sm" id="main_navbar">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-600 rounded-lg flex items-center justify-center text-white shadow-sm">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-850">EcoFeed <span className="text-brand-600">Admin</span></span>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Smart Food Waste Management</p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-brand-50 text-brand-700 rounded-full text-[11px] font-bold uppercase tracking-wider border border-brand-100">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
              System Active
            </div>

            <div className="flex items-center space-x-1.5 border border-slate-200/80 rounded-xl p-1 bg-slate-100/70">
              <button 
                id="tab_simulation_btn"
                onClick={() => setActiveTab('simulation')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition ${activeTab === 'simulation' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
              >
                Interactive App
              </button>
              <button 
                id="tab_sql_btn"
                onClick={() => setActiveTab('sql-portal')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition flex items-center space-x-1 ${activeTab === 'sql-portal' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>SQL Sandbox</span>
              </button>
              <button 
                id="tab_java_btn"
                onClick={() => setActiveTab('java-explorer')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition flex items-center space-x-1 ${activeTab === 'java-explorer' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>JSP & Java Codes</span>
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* 2. SUBBAR ROOT STATS (ACTIVE ROUTING CONSOLE EXPLANATION) */}
      <section className="bg-white border-b border-slate-200 px-4 py-2 text-xs text-slate-500 shadow-sm" id="metadata_subbar">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <strong>Live Environment Simulated</strong>
            <span className="text-slate-400">|</span>
            <span>Target Runtimes: Eclipse JEE, Tomcat 10, phpMyAdmin MySQL</span>
          </div>
          <div className="text-right">
            <span>Server URL: </span>
            <code className="bg-slate-100 px-2.5 py-0.5 rounded text-indigo-700 font-mono font-medium">jdbc:mysql://localhost:3306/food_waste_db</code>
          </div>
        </div>
      </section>

      {/* MAIN VIEWPORT */}
      <main className="flex-grow p-4 lg:p-6 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">

          {/* TAB A: INTERACTIVE STATE SENSOR SIMULATOR */}
          {activeTab === 'simulation' && (
            <motion.div
              key="sim_tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Simulator Role Selector Panel */}
              <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-md font-bold font-display text-slate-900">Role Simulation Desk</h3>
                  <p className="text-sm text-slate-500">Pick an actor workflow to trial registration, donation uploads, claiming logistics, and delivery stages directly.</p>
                </div>
                <div className="bg-slate-150 p-1.5 rounded-lg flex flex-wrap gap-1 border border-slate-200">
                  {(['admin', 'donor', 'ngo', 'agent'] as const).map(role => (
                    <button
                      key={role}
                      id={`role_btn_${role}`}
                      onClick={() => setSimRole(role)}
                      className={`px-4 py-2 rounded-md text-sm font-semibold capitalize transition ${simRole === role ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
                    >
                      {role === 'agent' ? 'Delivery Agent' : role === 'ngo' ? 'ngo (Charity)' : role}
                    </button>
                  ))}
                </div>
              </div>

              {/* IF NOT LOGGED IN IN THAT ROLE (EXCLUDING ADMIN), SHOW LOGIN / REGISTER BOX */}
              {!currentUser && simRole !== 'admin' ? (
                <div className="max-w-md mx-auto bg-white rounded-2xl shadow-md border border-slate-250 overflow-hidden" id="auth_block">
                  <div className="bg-brand-700 p-6 text-white">
                    <h3 className="text-lg font-bold font-display flex items-center space-x-2">
                      <UserCheck className="w-5 h-5" />
                      <span>{simRole.toUpperCase()} Login Portal</span>
                    </h3>
                    <p className="text-xs text-brand-100 mt-1">
                      {isRegistering 
                        ? "Register your credentials to start routing eco-safe donations." 
                        : "Enter your registered organizational identity or license number to authenticate."}
                    </p>
                  </div>

                  <div className="p-6">
                    {authError && (
                      <div className="mb-4 bg-red-50 border border-red-200 text-red-650 p-3.5 rounded-lg text-xs flex items-start space-x-2">
                        <AlertTriangle className="w-3.5 h-3.5 mt-0.5" />
                        <span>{authError}</span>
                      </div>
                    )}

                    {!isRegistering ? (
                      <form onSubmit={handleSimLogin} className="space-y-4">
                        {simRole === 'agent' ? (
                          <div>
                            <label className="block text-xs font-mono font-medium text-slate-600 uppercase mb-1">Driver License No.</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. DL-9988776655"
                              value={authLicense}
                              onChange={e => setAuthLicense(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
                            />
                          </div>
                        ) : (
                          <div>
                            <label className="block text-xs font-mono font-medium text-slate-600 uppercase mb-1">Email Coordinates</label>
                            <input
                              type="email"
                              required
                              placeholder={simRole === 'donor' ? 'info@greenolive.com' : 'contact@feedneedy.org'}
                              value={authEmail}
                              onChange={e => setAuthEmail(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
                            />
                          </div>
                        )}

                        <div>
                          <label className="block text-xs font-mono font-medium text-slate-600 uppercase mb-1">
                            {simRole === 'agent' ? 'Registered Phone' : 'Phone Number (Acts as password)'}
                          </label>
                          <input
                            type="text"
                            required
                            placeholder={simRole === 'agent' ? '9000000001' : '9876543210'}
                            value={authPhone}
                            onChange={e => setAuthPhone(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-brand-600"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-brand-600 text-white font-semibold py-2.5 rounded-lg text-sm hover:bg-brand-700 transition flex items-center justify-center space-x-2"
                        >
                          <span>Sign In Verification</span>
                        </button>

                        {/* Register toggle */}
                        {simRole !== 'agent' && (
                          <div className="text-center pt-2">
                            <span className="text-xs text-slate-500">Need a platform account? </span>
                            <button
                              type="button"
                              onClick={() => { setIsRegistering(true); setAuthError(''); }}
                              className="text-xs font-semibold text-brand-600 hover:underline"
                            >
                              Register here
                            </button>
                          </div>
                        )}
                      </form>
                    ) : (
                      <form onSubmit={handleSimRegister} className="space-y-3.5">
                        <div>
                          <label className="block text-xs font-mono font-bold text-slate-600 uppercase mb-0.5">Organization / Donor Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Community Food Bank"
                            value={regName}
                            onChange={e => setRegName(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-xs font-mono font-bold text-slate-600 uppercase mb-0.5">Email coordinate</label>
                            <input
                              type="email"
                              required
                              placeholder="contact@org.com"
                              value={regEmail}
                              onChange={e => setRegEmail(e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-bold text-slate-600 uppercase mb-0.5">Phone Number</label>
                            <input
                              type="text"
                              required
                              placeholder="9000000000"
                              value={regPhone}
                              onChange={e => setRegPhone(e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
                            />
                          </div>
                        </div>

                        {simRole === 'donor' && (
                          <div>
                            <label className="block text-xs font-mono font-bold text-slate-600 uppercase mb-0.5">Donor Type Classification</label>
                            <select
                              value={regDonorType}
                              onChange={e => setRegDonorType(e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none bg-white"
                            >
                              <option value="Restaurant">Restaurant Bistro</option>
                              <option value="Hotel">Hotel Pantry</option>
                              <option value="Supermarket">Supermarket Surplus Retailer</option>
                              <option value="Individual">Individual Donor</option>
                              <option value="Event Organizer">Event / Caterer Host</option>
                            </select>
                          </div>
                        )}

                        <div className="border-t border-slate-100 pt-2 font-display text-xs text-slate-500 font-semibold mb-1">
                          Postal Address Information
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="col-span-2">
                            <input
                              type="text"
                              placeholder="Street Address details"
                              value={regStreet}
                              onChange={e => setRegStreet(e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              placeholder="City"
                              value={regCity}
                              onChange={e => setRegCity(e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              placeholder="State"
                              value={regState}
                              onChange={e => setRegState(e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
                            />
                          </div>
                          <div className="col-span-2">
                            <input
                              type="text"
                              placeholder="ZIP / Pincode"
                              value={regPincode}
                              onChange={e => setRegPincode(e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-brand-600 text-white font-semibold py-2 rounded-lg text-xs hover:bg-brand-700 transition"
                        >
                          Complete Registration
                        </button>

                        <div className="text-center pt-1 animate-fade-in text-xs">
                          <button
                            type="button"
                            onClick={() => { setIsRegistering(false); setAuthError(''); }}
                            className="text-brand-600 underline font-semibold"
                          >
                            Back to Standard Login
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              ) : (
                /* IN-ROLE WORKSPACE DASHBOARDS */
                <div className="space-y-6">
                  
                  {/* WORKSPACE LOGGED BAR */}
                  <div className="bg-brand-50 border border-brand-100 px-4 py-3 rounded-lg flex flex-col md:flex-row md:items-center justify-between text-brand-900 gap-4">
                    <div className="flex items-center space-x-2">
                      <User className="w-5 h-5 text-brand-600 fill-brand-100" />
                      <div>
                        <span className="text-xs text-brand-700 font-semibold uppercase">Logged Session:</span>
                        <h4 className="text-sm font-bold">{currentUser?.name || 'Administrator Console'}</h4>
                      </div>
                    </div>
                    {simRole !== 'admin' && (
                      <button
                        onClick={() => setCurrentUser(null)}
                        className="text-xs font-bold text-red-600 border border-red-200 bg-white hover:bg-red-50 px-3 py-1 rounded"
                      >
                        Exit Workflow Session
                      </button>
                    )}
                  </div>

                  {/* ----------------------------------------------------------------- */}
                  {/* SIMULATOR COMPONENT 1: ADMIN CONSOLE */}
                  {simRole === 'admin' && (
                    <div className="space-y-6" id="admin_dashboard">
                      
                      {/* STATS COUNT GRID */}
                      <div className="grid grid-cols-2 md:grid-cols-6 gap-3.5">
                        {[
                          { title: 'Total Donors', value: totalDonorsCount, color: 'blue', icon: Users },
                          { title: 'Total NGOs', value: totalNgosCount, color: 'emerald', icon: Building2 },
                          { title: 'Donations Active', value: totalDonationsCount, color: 'green', icon: Heart },
                          { title: 'Total Deliveries', value: totalDeliveriesCount, color: 'purple', icon: Truck },
                          { title: 'Available Food Items', value: availableFoodCount, color: 'amber', icon: Clock },
                          { title: 'Delivered Packages', value: deliveredFoodCount, color: 'slate', icon: CheckCircle }
                        ].map((card, i) => (
                          <div key={i} className="bg-white p-4 rounded-xl border border-shadow border-slate-200 flex flex-col justify-between">
                            <div className="flex items-center justify-between text-slate-400">
                              <span className="text-xs font-semibold uppercase tracking-wider">{card.title}</span>
                              <card.icon className="w-4 h-4" />
                            </div>
                            <h2 className="text-2xl font-bold font-display text-slate-800 mt-2">{card.value}</h2>
                          </div>
                        ))}
                      </div>

                      {/* QUICK SYSTEM CHARTS PREVIEW */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* CHART 1: Quantity By Donor */}
                        <div className="bg-white p-5 rounded-xl border border-slate-200">
                          <h4 className="text-sm font-bold text-slate-705 font-display mb-4 flex items-center space-x-1">
                            <span>Donation Volume Distributions (By Donor)</span>
                          </h4>
                          <div className="space-y-3.5">
                            {globalDonors.map((d, index) => {
                              const totalDonatedOfThisDonor = globalDonations
                                .filter(f => f.donor_id === d.donor_id)
                                .reduce((acc, current) => acc + current.quantity, 0);
                              
                              const percentage = Math.min(100, (totalDonatedOfThisDonor / 150) * 100);
                              return (
                                <div key={index} className="space-y-1">
                                  <div className="flex justify-between text-xs">
                                    <span className="font-semibold text-slate-650">{d.donor_name}</span>
                                    <span className="font-mono text-slate-500 font-semibold">{totalDonatedOfThisDonor.toFixed(1)} kg</span>
                                  </div>
                                  <div className="w-full bg-slate-100 rounded-full h-2">
                                    <div 
                                      className="bg-brand-600 h-2 rounded-full transition-all" 
                                      style={{ width: `${Math.max(4, percentage)}%` }}
                                    ></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* CHART 2: Delivery stages */}
                        <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between">
                          <div>
                            <h4 className="text-sm font-bold text-slate-705 font-display mb-4">Redistribution Logistics Stages</h4>
                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div className="p-3.5 bg-purple-50 border border-purple-100 rounded-lg">
                                <span className="text-xs text-purple-650 uppercase font-mono block">Pending Hub</span>
                                <span className="text-xl font-bold text-purple-800 tracking-tight">
                                  {globalDeliveries.filter(d => d.status === 'Pending').length}
                                </span>
                              </div>
                              <div className="p-3.5 bg-orange-50 border border-orange-100 rounded-lg">
                                <span className="text-xs text-orange-650 uppercase font-mono block">In Transit</span>
                                <span className="text-xl font-bold text-orange-850 tracking-tight">
                                  {globalDeliveries.filter(d => d.status === 'Picked Up').length}
                                </span>
                              </div>
                              <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-lg">
                                <span className="text-xs text-emerald-650 uppercase font-mono block font-semibold">Delivered</span>
                                <span className="text-xl font-bold text-emerald-900 tracking-tight">
                                  {globalDeliveries.filter(d => d.status === 'Delivered').length}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="border-t border-slate-100 pt-4 mt-4 text-xs text-slate-500">
                            <strong>Recipient Household Coverage:</strong> We cater food supplies safely mapping {globalDependents.length} distinct child and senior dependents through charity centers.
                          </div>
                        </div>
                      </div>

                      {/* COMPLETE CRUD MANAGER FOR ALL 7 TABLES */}
                      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <div className="bg-slate-100 border-b border-secondary px-4 py-3 flex flex-wrap gap-2 items-center justify-between">
                          <div className="flex flex-wrap gap-1">
                            {([
                              { id: 'donors', label: 'DONOR' },
                              { id: 'ngos', label: 'NGO' },
                              { id: 'donations', label: 'FOOD_DONATION' },
                              { id: 'agents', label: 'DELIVERY_AGENT' },
                              { id: 'deliveries', label: 'DELIVERY' },
                              { id: 'recipients', label: 'RECIPIENT' },
                              { id: 'dependents', label: 'DEPENDENT' }
                            ] as const).map(tab => (
                              <button
                                key={tab.id}
                                onClick={() => setAdminCrudSubTab(tab.id)}
                                className={`px-2.5 py-1.5 rounded font-mono text-xs font-semibold uppercase transition ${adminCrudSubTab === tab.id ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>

                          <button
                            onClick={openAddModal}
                            className="bg-brand-600 text-white hover:bg-brand-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add New Entry</span>
                          </button>
                        </div>

                        {/* CRUD LIST VIEW */}
                        <div className="overflow-x-auto p-4 custom-scrollbar">
                          <table className="w-full text-xs text-left text-slate-600">
                            <thead className="text-slate-500 uppercase font-semibold bg-slate-50">
                              {adminCrudSubTab === 'donors' && (
                                <tr>
                                  <th className="p-3">ID</th>
                                  <th className="p-3">Donor Name</th>
                                  <th className="p-3">Type</th>
                                  <th className="p-3">Phone</th>
                                  <th className="p-3">Email</th>
                                  <th className="p-3">City</th>
                                  <th className="p-3 text-right">Actions</th>
                                </tr>
                              )}
                              {adminCrudSubTab === 'ngos' && (
                                <tr>
                                  <th className="p-3">ID</th>
                                  <th className="p-3">NGO Name</th>
                                  <th className="p-3">Phone</th>
                                  <th className="p-3">Email</th>
                                  <th className="p-3">City</th>
                                  <th className="p-3 text-right">Actions</th>
                                </tr>
                              )}
                              {adminCrudSubTab === 'donations' && (
                                <tr>
                                  <th className="p-3">ID</th>
                                  <th className="p-3">Food Name</th>
                                  <th className="p-3">Quantity</th>
                                  <th className="p-3">Status</th>
                                  <th className="p-3">Prepared</th>
                                  <th className="p-3">Expiring</th>
                                  <th className="p-3 text-right">Actions</th>
                                </tr>
                              )}
                              {adminCrudSubTab === 'agents' && (
                                <tr>
                                  <th className="p-3">ID</th>
                                  <th className="p-3">Agent Name</th>
                                  <th className="p-3">Phone</th>
                                  <th className="p-3">Vehicle No</th>
                                  <th className="p-3">License</th>
                                  <th className="p-3 text-right">Actions</th>
                                </tr>
                              )}
                              {adminCrudSubTab === 'deliveries' && (
                                <tr>
                                  <th className="p-3">ID</th>
                                  <th className="p-3">Donation Item</th>
                                  <th className="p-3">Assigned Courier</th>
                                  <th className="p-3">Status</th>
                                  <th className="p-3 text-right">Actions</th>
                                </tr>
                              )}
                              {adminCrudSubTab === 'recipients' && (
                                <tr>
                                  <th className="p-3">ID</th>
                                  <th className="p-3">Recipient Name</th>
                                  <th className="p-3">Phone</th>
                                  <th className="p-3">Street Address</th>
                                  <th className="p-3">City</th>
                                  <th className="p-3 tracking-wide text-right">Actions</th>
                                </tr>
                              )}
                              {adminCrudSubTab === 'dependents' && (
                                <tr>
                                  <th className="p-3">Recipient ID</th>
                                  <th className="p-3">Dependent Name</th>
                                  <th className="p-3">Age</th>
                                  <th className="p-3">Sex</th>
                                  <th className="p-3 text-right">Actions</th>
                                </tr>
                              )}
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-mono">
                              {/* 1. DONORS LIST */}
                              {adminCrudSubTab === 'donors' && globalDonors.map(d => (
                                <tr key={d.donor_id} className="hover:bg-slate-50">
                                  <td className="p-3 font-semibold text-slate-800">{d.donor_id}</td>
                                  <td className="p-3">{d.donor_name}</td>
                                  <td className="p-3">{d.donor_type}</td>
                                  <td className="p-3">{d.phone}</td>
                                  <td className="p-3">{d.email}</td>
                                  <td className="p-3">{d.city}</td>
                                  <td className="p-3 text-right space-x-2">
                                    <button onClick={() => openEditModal(d, 'donor_id')} className="text-indigo-600 hover:underline"><Edit3 className="w-3.5 h-3.5 inline"/></button>
                                    <button onClick={() => triggerDelete('donors', d.donor_id)} className="text-red-600 hover:underline"><Trash2 className="w-3.5 h-3.5 inline"/></button>
                                  </td>
                                </tr>
                              ))}

                              {/* 2. NGOs LIST */}
                              {adminCrudSubTab === 'ngos' && globalNgos.map(n => (
                                <tr key={n.ngo_id} className="hover:bg-slate-50">
                                  <td className="p-3 font-semibold text-slate-800">{n.ngo_id}</td>
                                  <td className="p-3">{n.ngo_name}</td>
                                  <td className="p-3">{n.phone}</td>
                                  <td className="p-3">{n.email}</td>
                                  <td className="p-3">{n.city}</td>
                                  <td className="p-3 text-right space-x-2">
                                    <button onClick={() => openEditModal(n, 'ngo_id')} className="text-indigo-600 hover:underline"><Edit3 className="w-3.5 h-3.5 inline"/></button>
                                    <button onClick={() => triggerDelete('ngos', n.ngo_id)} className="text-red-600 hover:underline"><Trash2 className="w-3.5 h-3.5 inline"/></button>
                                  </td>
                                </tr>
                              ))}

                              {/* 3. DONATIONS */}
                              {adminCrudSubTab === 'donations' && globalDonations.map(fd => (
                                <tr key={fd.donation_id} className="hover:bg-slate-50">
                                  <td className="p-3 font-semibold text-slate-800">{fd.donation_id}</td>
                                  <td className="p-3 font-semibold">{fd.food_name}</td>
                                  <td className="p-3">{fd.quantity} {fd.unit}</td>
                                  <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${fd.status === 'Available' ? 'bg-green-100 text-green-800' : fd.status === 'Delivered' ? 'bg-slate-100 text-slate-800' : 'bg-amber-100 text-amber-800'}`}>
                                      {fd.status}
                                    </span>
                                  </td>
                                  <td className="p-3">{fd.prepared_on}</td>
                                  <td className="p-3 text-red-600">{fd.expiry_datetime}</td>
                                  <td className="p-3 text-right space-x-2">
                                    <button onClick={() => openEditModal(fd, 'donation_id')} className="text-indigo-600 hover:underline"><Edit3 className="w-3.5 h-3.5 inline"/></button>
                                    <button onClick={() => triggerDelete('donations', fd.donation_id)} className="text-red-600 hover:underline"><Trash2 className="w-3.5 h-3.5 inline"/></button>
                                  </td>
                                </tr>
                              ))}

                              {/* 4. AGENTS */}
                              {adminCrudSubTab === 'agents' && globalAgents.map(a => (
                                <tr key={a.agent_id} className="hover:bg-slate-50">
                                  <td className="p-3 font-semibold text-slate-800">{a.agent_id}</td>
                                  <td className="p-3">{a.agent_name}</td>
                                  <td className="p-3">{a.phone}</td>
                                  <td className="p-3">{a.vehicle_no}</td>
                                  <td className="p-3">{a.license_no}</td>
                                  <td className="p-3 text-right space-x-2">
                                    <button onClick={() => openEditModal(a, 'agent_id')} className="text-indigo-600 hover:underline"><Edit3 className="w-3.5 h-3.5 inline"/></button>
                                    <button onClick={() => triggerDelete('agents', a.agent_id)} className="text-red-600 hover:underline"><Trash2 className="w-3.5 h-3.5 inline"/></button>
                                  </td>
                                </tr>
                              ))}

                              {/* 5. DELIVERIES */}
                              {adminCrudSubTab === 'deliveries' && globalDeliveries.map(del => {
                                const matched = globalDonations.find(d => d.donation_id === del.donation_id);
                                const courierObj = globalAgents.find(a => a.agent_id === del.agent_id);
                                return (
                                  <tr key={del.delivery_id} className="hover:bg-slate-50">
                                    <td className="p-3 font-semibold text-slate-800">{del.delivery_id}</td>
                                    <td className="p-3">{matched ? matched.food_name : 'Item #' + del.donation_id}</td>
                                    <td className="p-3">{courierObj ? courierObj.agent_name : 'Agent #' + del.agent_id}</td>
                                    <td className="p-3">
                                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${del.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'}`}>
                                        {del.status}
                                      </span>
                                    </td>
                                    <td className="p-3 text-right space-x-2">
                                      <button onClick={() => openEditModal(del, 'delivery_id')} className="text-indigo-600 hover:underline"><Edit3 className="w-3.5 h-3.5 inline"/></button>
                                      <button onClick={() => triggerDelete('deliveries', del.delivery_id)} className="text-red-600 hover:underline"><Trash2 className="w-3.5 h-3.5 inline"/></button>
                                    </td>
                                  </tr>
                                );
                              })}

                              {/* 6. RECIPIENTS */}
                              {adminCrudSubTab === 'recipients' && globalRecipients.map(r => (
                                <tr key={r.recipient_id} className="hover:bg-slate-50">
                                  <td className="p-3 font-semibold text-slate-800">{r.recipient_id}</td>
                                  <td className="p-3">{r.recipient_name}</td>
                                  <td className="p-3">{r.phone}</td>
                                  <td className="p-3">{r.street}</td>
                                  <td className="p-3">{r.city}</td>
                                  <td className="p-3 text-right space-x-2">
                                    <button onClick={() => openEditModal(r, 'recipient_id')} className="text-indigo-600 hover:underline"><Edit3 className="w-3.5 h-3.5 inline"/></button>
                                    <button onClick={() => triggerDelete('recipients', r.recipient_id)} className="text-red-600 hover:underline"><Trash2 className="w-3.5 h-3.5 inline"/></button>
                                  </td>
                                </tr>
                              ))}

                              {/* 7. DEPENDENTS */}
                              {adminCrudSubTab === 'dependents' && globalDependents.map((dep, index) => (
                                <tr key={index} className="hover:bg-slate-50">
                                  <td className="p-3 font-semibold text-slate-800">{dep.recipient_id}</td>
                                  <td className="p-3">{dep.dep_name}</td>
                                  <td className="p-3">{dep.age}</td>
                                  <td className="p-3 uppercase">{dep.sex}</td>
                                  <td className="p-3 text-right">
                                    <button 
                                      onClick={() => {
                                        if (confirm("Delete this dependent profile?")) {
                                          fetch(`/api/dependents/${dep.recipient_id}/${encodeURIComponent(dep.dep_name)}`, { method: 'DELETE' })
                                            .then(r => r.json())
                                            .then(() => reloadData());
                                        }
                                      }} 
                                      className="text-red-600 hover:underline"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 inline"/>
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* ----------------------------------------------------------------- */}
                  {/* SIMULATOR COMPONENT 2: DONOR FLOWS */}
                  {simRole === 'donor' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      
                      {/* Left Side: Create Donation Form */}
                      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex items-center space-x-2">
                          <ShoppingBag className="w-6 h-6 text-brand-600" />
                          <div>
                            <span className="text-[10px] text-slate-450 uppercase block font-semibold">Step 1</span>
                            <h4 className="text-sm font-bold text-slate-800">Lodge Surplus Food Donation</h4>
                          </div>
                        </div>

                        {donorSuccessMsg && (
                          <div className="p-3.5 bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs rounded-lg flex items-center space-x-2">
                            <CheckCircle className="w-5 h-5 flex-shrink-0" />
                            <span>{donorSuccessMsg}</span>
                          </div>
                        )}

                        <form onSubmit={handleAddNewDonation} className="space-y-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-0.5">Food Item Category/Name</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Traditional Rice Pilaf Or Fresh Bakery Buns"
                              value={newFoodName}
                              onChange={e => setNewFoodName(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-250 text-xs focus:outline-none focus:border-brand-600"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-0.5">Quantity Weight</label>
                              <input
                                type="number"
                                step="0.1"
                                required
                                placeholder="e.g. 15.50"
                                value={newQuantity}
                                onChange={e => setNewQuantity(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-250 text-xs focus:outline-none focus:border-brand-600"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-0.5">Unit Metric</label>
                              <select
                                value={newUnit}
                                onChange={e => setNewUnit(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-250 text-xs focus:outline-none bg-white font-mono"
                              >
                                <option value="kg">kg (weight)</option>
                                <option value="Liters">Liters (liquids)</option>
                                <option value="Servings">Servings (portions)</option>
                                <option value="Packets">Packets (box/cartons)</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-0.5">Time of Preparation</label>
                            <input
                              type="datetime-local"
                              required
                              value={newPreparedOn}
                              onChange={e => setNewPreparedOn(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-250 text-xs focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-0.5">Safety Expiration Date & Time</label>
                            <input
                              type="datetime-local"
                              required
                              value={newExpiry}
                              onChange={e => setNewExpiry(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-250 text-xs focus:outline-none text-red-650"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-0.5">Packaging Notes & Temperature Instructions</label>
                            <textarea
                              rows={2}
                              placeholder="Please detail container types, potential allergens, and storage directives if any..."
                              value={newNotes}
                              onChange={e => setNewNotes(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-slate-250 text-xs focus:outline-none focus:border-brand-600"
                            />
                          </div>

                          <button
                            type="submit"
                            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 rounded-lg text-xs transition"
                          >
                            Submit to Public registry
                          </button>
                        </form>
                      </div>

                      {/* Right Side: Active History and Claims tracker */}
                      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-2 space-y-4">
                        <h4 className="text-sm font-bold text-slate-800 flex items-center space-x-1.5">
                          <Clock className="w-4 h-4 text-brand-600" />
                          <span>Your Active Donations History</span>
                        </h4>

                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left text-slate-600">
                            <thead className="bg-slate-50 font-semibold uppercase text-slate-500">
                              <tr>
                                <th className="p-2.5">ID</th>
                                <th className="p-2.5">Food Item</th>
                                <th className="p-2.5">Quantity</th>
                                <th className="p-2.5">Status</th>
                                <th className="p-2.5 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-mono">
                              {globalDonations
                                .filter(f => f.donor_id === currentUser.donor_id)
                                .map(f => (
                                  <tr key={f.donation_id} className="hover:bg-slate-50">
                                    <td className="p-2.5 text-slate-400 font-bold">#{f.donation_id}</td>
                                    <td className="p-2.5 font-semibold text-slate-800">{f.food_name}</td>
                                    <td className="p-2.5">{f.quantity} {f.unit}</td>
                                    <td className="p-2.5">
                                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${f.status === 'Available' ? 'bg-green-100 text-green-800' : f.status === 'Delivered' ? 'bg-indigo-100 text-indigo-800' : 'bg-yellow-105 text-yellow-800'}`}>
                                        {f.status}
                                      </span>
                                    </td>
                                    <td className="p-2.5 text-right">
                                      <button
                                        onClick={() => triggerDelete('donations', f.donation_id)}
                                        className="text-red-600 hover:underline"
                                      >
                                        Delete
                                      </button>
                                    </td>
                                  </tr>
                              ))}
                              {globalDonations.filter(f => f.donor_id === currentUser.donor_id).length === 0 && (
                                <tr>
                                  <td colSpan={5} className="p-6 text-center text-slate-400 italic">
                                    No food donations registered under your account yet. Use the left pane to submit!
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* ----------------------------------------------------------------- */}
                  {/* SIMULATOR COMPONENT 3: NGO CHARITY WORKSTATIONS */}
                  {simRole === 'ngo' && (
                    <div className="space-y-6">
                      
                      {/* Available Grid */}
                      <div className="bg-white p-5 rounded-2xl border border-slate-205">
                        <div className="flex items-center justify-between border-b border-light pb-4 mb-4">
                          <div>
                            <h4 className="text-md font-bold text-slate-800 font-display">Active Food Surplus Availability Registry</h4>
                            <p className="text-xs text-slate-450 mt-1">Claim unallocated surplus meals supplied by local restaurants to routing coordinators.</p>
                          </div>
                          <span className="bg-green-55 border border-brand-100 text-brand-700 px-3 py-1 rounded-full text-xs font-bold font-mono">
                            {globalDonations.filter(fd => fd.status === 'Available').length} Available Items
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {globalDonations
                            .filter(f => f.status === 'Available')
                            .map(item => (
                              <div key={item.donation_id} className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:shadow-sm bg-slate-50 transition">
                                <div className="space-y-1.5">
                                  <div className="flex justify-between items-start">
                                    <span className="text-[10px] font-mono text-indigo-700 font-bold tracking-tight bg-indigo-50 px-2 py-0.5 rounded">
                                      DONOR: {item.donor_name}
                                    </span>
                                    <span className="text-[10px] font-bold uppercase text-red-600 flex items-center space-x-0.5">
                                      <Clock className="w-2.5 h-2.5" />
                                      <span>Fresh</span>
                                    </span>
                                  </div>
                                  <h3 className="text-md font-bold text-slate-800">{item.food_name}</h3>
                                  <p className="text-2xl font-black text-brand-600 font-display">
                                    {item.quantity} <span className="text-xs font-mono font-bold text-slate-450">{item.unit}</span>
                                  </p>
                                  <div className="space-y-1 text-[11px] text-slate-500 font-mono">
                                    <div>Prepared: {item.prepared_on}</div>
                                    <div className="text-red-500 font-semibold truncate">Expires: {item.expiry_datetime}</div>
                                  </div>
                                  {item.notes && (
                                    <p className="text-[11px] text-slate-450 italic bg-white p-2 rounded border border-slate-100">
                                      "{item.notes}"
                                    </p>
                                  )}
                                </div>

                                <button
                                  id={`claim_donation_${item.donation_id}`}
                                  onClick={() => handleNGOAcceptDonation(item.donation_id)}
                                  className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2 mt-4 rounded-lg flex items-center justify-center space-x-1"
                                >
                                  <span>Claim Donation &amp; route Deliverer</span>
                                  <ChevronRight className="w-3 h-3" />
                                </button>
                              </div>
                          ))}

                          {globalDonations.filter(f => f.status === 'Available').length === 0 && (
                            <div className="col-span-3 p-10 text-center text-slate-400 italic bg-slate-50 border border-dashed rounded-xl">
                              No unallocated food items posted in your district currently. Refresh dashboard or log in as Donor to register new meals!
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Claims tracked list */}
                      <div className="bg-white p-5 rounded-xl border border-slate-200">
                        <div className="border-b border-light pb-3 mb-3">
                          <h4 className="text-sm font-bold text-slate-800">Your NGO's Active Intake Shipments</h4>
                          <p className="text-xs text-slate-400">Track transport routing courier progress.</p>
                        </div>
                        
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left text-slate-500 font-mono">
                            <thead className="bg-slate-50 uppercase font-semibold text-slate-450">
                              <tr>
                                <th className="p-2">Donation ID</th>
                                <th className="p-2">Food coordinates</th>
                                <th className="p-2">Origin weight</th>
                                <th className="p-2">Delivery stage Coordinator</th>
                                <th className="p-2">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                              {globalDeliveries
                                .filter(del => {
                                  const matchingDonation = globalDonations.find(f => f.donation_id === del.donation_id);
                                  return matchingDonation && matchingDonation.ngo_id === currentUser.ngo_id;
                                })
                                .map(del => (
                                  <tr key={del.delivery_id}>
                                    <td className="p-2 font-bold text-indigo-700">#{del.donation_id}</td>
                                    <td className="p-2 font-semibold text-slate-800">{del.food_name}</td>
                                    <td className="p-2">{del.quantity} {del.unit}</td>
                                    <td className="p-2 font-semibold">{del.agent_name || 'Dispatch pending...'}</td>
                                    <td className="p-2">
                                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${del.status === 'Delivered' ? 'bg-green-150 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {del.status}
                                      </span>
                                    </td>
                                  </tr>
                              ))}
                              {globalDeliveries.filter(del => {
                                const matchingDonation = globalDonations.find(f => f.donation_id === del.donation_id);
                                return matchingDonation && matchingDonation.ngo_id === currentUser.ngo_id;
                              }).length === 0 && (
                                <tr>
                                  <td colSpan={5} className="p-4 text-center text-slate-400 italic">
                                    No active shipments being tracked currently. Claim an item from the top board first.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* ----------------------------------------------------------------- */}
                  {/* SIMULATOR COMPONENT 4: DELIVERY AGENT PORTAL */}
                  {simRole === 'agent' && (
                    <div className="max-w-2xl mx-auto space-y-6">
                      
                      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                        <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl">
                          <div>
                            <span className="text-xs text-slate-400 uppercase font-mono block">Vehicle Registered:</span>
                            <span className="text-md font-bold text-slate-800 font-display">{currentUser.vehicle_no || 'MC-12-AB-3456'}</span>
                          </div>
                          <div>
                            <span className="text-xs text-slate-400 uppercase font-mono block">License coordinates:</span>
                            <span className="text-md font-semibold text-slate-700 font-mono">{currentUser.license_no}</span>
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-bold text-slate-800 flex items-center space-x-1.5 pb-2 mb-2 border-b">
                            <Truck className="w-4 h-4 text-brand-600" />
                            <span>Your Assigned Delivery Dispatches ({globalDeliveries.filter(d => d.agent_id === currentUser.agent_id).length})</span>
                          </h4>

                          <div className="space-y-4 pt-1">
                            {globalDeliveries
                              .filter(d => d.agent_id === currentUser.agent_id)
                              .map((job) => {
                                // Match ngo address
                                const donationObj = globalDonations.find(fd => fd.donation_id === job.donation_id);
                                const donorObj = donationObj ? globalDonors.find(d => d.donor_id === donationObj.donor_id) : null;
                                const ngoObj = donationObj ? globalNgos.find(n => n.ngo_id === donationObj.ngo_id) : null;
                                return (
                                  <div key={job.delivery_id} className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
                                    <div className="flex justify-between items-start">
                                      <div>
                                        <span className="text-xs font-bold text-purple-700 font-mono">DISPATCH TASK #{job.delivery_id}</span>
                                        <h3 className="text-md font-bold text-slate-800 mt-0.5">{job.food_name}</h3>
                                      </div>
                                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${job.status === 'Delivered' ? 'bg-slate-200 text-slate-800' : 'bg-purple-100 text-purple-850'}`}>
                                        {job.status}
                                      </span>
                                    </div>

                                    {/* Route visualizer */}
                                    <div className="grid grid-cols-2 gap-4 text-xs">
                                      <div className="bg-white p-2.5 rounded border border-slate-100 space-y-1">
                                        <div className="text-slate-400 uppercase font-bold tracking-wider text-[9px] font-mono">Pick From Donor:</div>
                                        <div className="font-semibold text-slate-800">{donorObj ? donorObj.donor_name : 'No donor found'}</div>
                                        <div className="text-slate-500 font-mono mb-1">{donorObj ? `${donorObj.street}, ${donorObj.city}` : ''}</div>
                                      </div>
                                      <div className="bg-white p-2.5 rounded border border-slate-100 space-y-1">
                                        <div className="text-slate-400 uppercase font-bold tracking-wider text-[9px] font-mono">Deliver To NGO:</div>
                                        <div className="font-semibold text-slate-850">{ngoObj ? ngoObj.ngo_name : 'Unassigned'}</div>
                                        <div className="text-slate-500 font-mono mb-1">{ngoObj ? `${ngoObj.street}, ${ngoObj.city}` : ''}</div>
                                      </div>
                                    </div>

                                    <div className="flex justify-end gap-2 pt-2">
                                      {job.status === 'Pending' && (
                                        <button
                                          id={`agent_pickup_btn_${job.delivery_id}`}
                                          onClick={() => handleAgentDeliveryWorkflow(job.delivery_id, 'Picked Up')}
                                          className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-4 py-1.5 rounded-lg text-xs"
                                        >
                                          Confirm Package Pickup
                                        </button>
                                      )}
                                      {job.status === 'Picked Up' && (
                                        <button
                                          id={`agent_deliver_btn_${job.delivery_id}`}
                                          onClick={() => handleAgentDeliveryWorkflow(job.delivery_id, 'Delivered')}
                                          className="bg-purple-750 bg-indigo-650 hover:bg-brand-705 text-white font-bold px-4 py-1.5 rounded-lg text-xs"
                                        >
                                          Mark Dispatch Complete
                                        </button>
                                      )}
                                      {job.status === 'Delivered' && (
                                        <div className="text-xs text-brand-700 bg-brand-50 border border-brand-100 px-3 py-1 rounded-lg flex items-center space-x-1 font-semibold">
                                          <CheckCircle className="w-3.5 h-3.5" />
                                          <span>Delivery Completed Perfectly!</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}

                            {globalDeliveries.filter(d => d.agent_id === currentUser.agent_id).length === 0 && (
                              <div className="p-8 text-center text-slate-400 font-semibold text-xs italic">
                                No transport logistics jobs dispatched to your profile coordinates yet.
                              </div>
                            )}
                          </div>
                        </div>

                      </div>

                    </div>
                  )}

                </div>
              )}

            </motion.div>
          )}

          {/* TAB B: SQL COMPILER AND INTERACTIVE REPORTS */}
          {activeTab === 'sql-portal' && (
            <motion.div
              key="sql_portal_tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              
              {/* Left Column: Preset Selector and Instructions */}
              <div className="space-y-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
                  <h3 className="text-md font-bold font-display text-slate-800 flex items-center space-x-2">
                    <Database className="w-5 h-5 text-brand-600" />
                    <span>Analytical SQL Reports</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    The Smart Food Waste system executes these exact transactional SQL join aggregation directives within Java Servlets controllers to populate admin analytical stats. Select one to reload!
                  </p>
                </div>

                <div className="space-y-2">
                  {SQL_PRESETS.map((p, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedSQLReport(index)}
                      className={`w-full text-left p-3.5 rounded-xl border transition flex items-start space-x-3 text-xs ${selectedSQLReport === index ? 'bg-brand-50 border-brand-300 shadow-sm' : 'bg-white border-slate-200 hover:bg-slate-100'}`}
                    >
                      <div className={`p-1.5 rounded-lg ${selectedSQLReport === index ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                        <Play className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <strong className="block text-slate-800 font-semibold mb-0.5">{p.title}</strong>
                        <span className="text-slate-500 leading-normal line-clamp-2">{p.desc}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Column: Code Console and Tabular Outputs */}
              <div className="lg:col-span-2 space-y-4">
                
                {/* Compiler Box */}
                <div className="bg-slate-900 rounded-xl overflow-hidden shadow-md flex flex-col">
                  <div className="bg-slate-950 px-4 py-2.5 flex items-center justify-between text-slate-350">
                    <div className="flex items-center space-x-2 font-mono text-xs">
                      <Terminal className="w-4 h-4 text-brand-500" />
                      <span>SQL Workbench Console Terminal</span>
                    </div>
                    <span className="bg-slate-800 text-[10px] uppercase font-bold tracking-widest text-slate-400 px-2 py-0.5 rounded font-mono">
                      MySQL Engine
                    </span>
                  </div>

                  <div className="p-3 bg-slate-900 border-b border-slate-800">
                    <textarea
                      rows={5}
                      value={customSQLQuery}
                      onChange={e => setCustomSQLQuery(e.target.value)}
                      className="w-full bg-transparent text-emerald-400 font-mono text-xs focus:outline-none p-1.5 leading-relaxed custom-scrollbar outline-none border-none shadow-none"
                    />
                  </div>

                  <div className="bg-slate-950 px-4 py-2.5 flex justify-between items-center">
                    <span className="text-[10px] text-slate-500 font-mono italic">
                      Tip: You can modify standard syntax strings here to verify constraints.
                    </span>

                    <button
                      id="sql_execute_btn"
                      onClick={handleExecuteSQL}
                      disabled={sqlLoading}
                      className="bg-brand-600 hover:bg-brand-700 disabled:opacity-45 text-white text-xs font-bold px-4 py-1.5 rounded-lg flex items-center space-x-1.5 transition"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>{sqlLoading ? 'Compiling Query...' : 'Execute Statement'}</span>
                    </button>
                  </div>
                </div>

                {/* Outputs Panel */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="bg-slate-50 border-b border-light px-4 py-3 flex justify-between items-center">
                    <div>
                      <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-450">Query Compilation Logs Console</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">Executes against mock state reflecting SQLite variables.</p>
                    </div>
                    
                    <button 
                      onClick={() => { reloadData(); handleExecuteSQL(); }}
                      className="text-[11px] text-indigo-700 font-semibold hover:underline flex items-center space-x-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Sync Realtime Variables Data</span>
                    </button>
                  </div>

                  <div className="p-4 overflow-x-auto min-h-[220px]">
                    {sqlError && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-4 rounded-lg font-mono">
                        <div className="font-bold uppercase tracking-wider mb-1">MySQL Syntax Error Exception:</div>
                        {sqlError}
                      </div>
                    )}

                    {sqlResult ? (
                      <div className="space-y-4">
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left text-slate-600 font-mono">
                            <thead className="bg-slate-100 uppercase tracking-wide font-black text-slate-500 border-b border-slate-200">
                              <tr>
                                {sqlResult.headers.map((h, index) => (
                                  <th key={index} className="p-3 border-r border-slate-200">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-150">
                              {sqlResult.rows.map((rowArr, rowIndex) => (
                                <tr key={rowIndex} className="hover:bg-slate-50">
                                  {rowArr.map((cell, cellIndex) => (
                                    <td key={cellIndex} className="p-3 border-r border-slate-150 text-slate-800">
                                      {cell === null ? <span className="text-slate-400 font-semibold">NULL</span> : String(cell)}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                              {sqlResult.rows.length === 0 && (
                                <tr>
                                  <td colSpan={sqlResult.headers.length} className="p-6 text-center italic text-slate-400 bg-slate-50">
                                    Result set returned empty. (No matching rows computed).
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>

                        <div className="text-[11px] text-slate-450 font-mono tracking-wide text-right bg-slate-50 p-2.5 rounded border">
                          COMPILER LOG: <strong>{sqlResult.rows.length} rows</strong> evaluated successfully in 0.04 ms.
                        </div>
                      </div>
                    ) : (
                      !sqlError && (
                        <div className="flex flex-col items-center justify-center text-slate-400 p-8">
                          <Database className="w-8 h-8 text-slate-300 mb-2 animate-bounce hover:text-brand-500 duration-1000" />
                          <span className="text-xs font-semibold">Terminal Standing By.</span>
                          <span className="text-[11px] text-slate-400 mt-1">Click "Execute Statement" to launch query logs evaluation.</span>
                        </div>
                      )
                    )}
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* TAB C: SOURCES AND TOMCAT/MAVEN BLUEPRINT EXPORTERS */}
          {activeTab === 'java-explorer' && (
            <motion.div
              key="java_tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white border rounded-xl shadow-md p-5 space-y-6"
            >
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
                <div>
                  <h3 className="text-md font-bold font-none text-slate-800">Apache Tomcat &amp; Maven JEE Source Base</h3>
                  <p className="text-xs text-slate-500 mt-1">Review the production Java Web app structure written to your workspace. Download or translate this code directly for local deployment.</p>
                </div>

                <div className="flex space-x-1.5">
                  <button
                    onClick={() => setJavaFileIndex('sql')}
                    className={`px-3 py-1.5 rounded text-xs font-mono font-bold uppercase transition ${javaFileIndex === 'sql' ? 'bg-indigo-650 bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                  >
                    food_waste_db.sql
                  </button>
                  <button
                    onClick={() => setJavaFileIndex('jdbc')}
                    className={`px-3 py-1.5 rounded text-xs font-mono font-bold uppercase transition ${javaFileIndex === 'jdbc' ? 'bg-indigo-650 bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                  >
                    DBConnection.java
                  </button>
                  <button
                    onClick={() => setJavaFileIndex('donationDAO')}
                    className={`px-3 py-1.5 rounded text-xs font-mono font-bold uppercase transition ${javaFileIndex === 'donationDAO' ? 'bg-indigo-650 bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                  >
                    FoodDonationDAO.java
                  </button>
                </div>
              </div>

              {/* Code viewer box */}
              <div className="space-y-2">
                <div className="bg-slate-900 rounded-xl overflow-hidden relative">
                  <div className="bg-slate-950 px-4 py-2 flex justify-between items-center text-slate-400 text-xs font-mono">
                    <span>
                      {javaFileIndex === 'sql' ? 'database/food_waste_db.sql' : javaFileIndex === 'jdbc' ? 'src/main/java/util/DBConnection.java' : 'src/main/java/dao/FoodDonationDAO.java'}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(JAVA_SOURCES[javaFileIndex]);
                        alert("Source clipped successfully to copy buffer!");
                      }}
                      className="text-brand-500 hover:underline font-semibold"
                    >
                      Copy Snippet
                    </button>
                  </div>
                  <pre className="p-4 text-xs font-mono text-emerald-400 overflow-x-auto leading-relaxed max-h-[350px] custom-scrollbar">
                    <code>{JAVA_SOURCES[javaFileIndex]}</code>
                  </pre>
                </div>
              </div>

              {/* Tomcat Setup Guide Summary */}
              <div className="p-4 bg-emerald-50 border border-brand-200 rounded-xl space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest font-mono">Integrated Tomcat 10 &amp; MySQL Setup Guide</h4>
                <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside pl-1.5">
                  <li>Start MySQL server via <strong>XAMPP</strong> or similar, and search/create <code>food_waste_db</code> in phpMyAdmin.</li>
                  <li>Import the complete SQL Schema script using the <strong>Import</strong> tab on phpMyAdmin.</li>
                  <li>In Eclipse IDE or IntelliJ Ultimate, choose <strong>Import Project ➔ Maven ➔ Existing Maven Projects</strong>, targeting the root <code>pom.xml</code> file.</li>
                  <li>Configure Tomcat Server v10.x inside your IDE, deployment target point artifact as <strong>FoodWasteManagement:war</strong>.</li>
                  <li>Run Server, and access route: <code>http://localhost:8080/FoodWasteManagement/</code> to operate roles login dashboards.</li>
                </ol>
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* --- ADD/EDIT MODAL OVERLAY (FOR ADMIN REST ENDPOINTS UPDATING) --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl border w-full max-w-md overflow-hidden animate-scale-up">
            <div className="bg-slate-900 text-white px-5 py-3.5 flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase tracking-wider font-mono">
                {crudEditId !== null ? `Modify ${adminCrudSubTab.toUpperCase()} Record` : `Add New ${adminCrudSubTab.toUpperCase()} entry`}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white font-bold">&times;</button>
            </div>

            <form onSubmit={saveCrudRecord} className="p-5 space-y-3.5">
              
              {/* Conditional input fields rendering based on subtab types */}
              {adminCrudSubTab === 'donors' && (
                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Donor Name"
                    value={crudPayload.donor_name || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, donor_name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Donor Type (e.g. Restaurant, Hotel)"
                    value={crudPayload.donor_type || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, donor_type: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Phone coordination"
                    value={crudPayload.phone || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, phone: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email coordinate"
                    value={crudPayload.email || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, email: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={crudPayload.city || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, city: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                </div>
              )}

              {adminCrudSubTab === 'ngos' && (
                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="NGO Name"
                    value={crudPayload.ngo_name || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, ngo_name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Phone coordinate"
                    value={crudPayload.phone || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, phone: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email coordinate"
                    value={crudPayload.email || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, email: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={crudPayload.city || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, city: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                </div>
              )}

              {adminCrudSubTab === 'donations' && (
                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Food Item Title"
                    value={crudPayload.food_name || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, food_name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="Weight Quantity"
                    value={crudPayload.quantity || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, quantity: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Unit (e.g. kg, Servings)"
                    value={crudPayload.unit || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, unit: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <select
                    value={crudPayload.status || 'Available'}
                    onChange={e => setCrudPayload({ ...crudPayload, status: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                  >
                    <option value="Available">Available</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Picked Up">Picked Up</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              )}

              {adminCrudSubTab === 'agents' && (
                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Agent Name"
                    value={crudPayload.agent_name || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, agent_name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Contact Phone"
                    value={crudPayload.phone || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, phone: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Vehicle License Plate No."
                    value={crudPayload.vehicle_no || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, vehicle_no: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Driver License No."
                    value={crudPayload.license_no || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, license_no: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                </div>
              )}

              {adminCrudSubTab === 'deliveries' && (
                <div className="space-y-3">
                  <input
                    type="number"
                    required
                    placeholder="Linked Food Donation ID"
                    value={crudPayload.donation_id || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, donation_id: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Assigned Agent ID"
                    value={crudPayload.agent_id || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, agent_id: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <select
                    value={crudPayload.status || 'Pending'}
                    onChange={e => setCrudPayload({ ...crudPayload, status: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Picked Up">Picked Up</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              )}

              {adminCrudSubTab === 'recipients' && (
                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Recipient Charity Name"
                    value={crudPayload.recipient_name || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, recipient_name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Representative Phone"
                    value={crudPayload.phone || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, phone: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Street Address"
                    value={crudPayload.street || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, street: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={crudPayload.city || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, city: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                </div>
              )}

              {adminCrudSubTab === 'dependents' && (
                <div className="space-y-3">
                  <input
                    type="number"
                    required
                    placeholder="Linked Recipient ID"
                    value={crudPayload.recipient_id || ''}
                    disabled={crudEditId !== null}
                    onChange={e => setCrudPayload({ ...crudPayload, recipient_id: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs disabled:bg-slate-100"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Dependent Name"
                    value={crudPayload.dep_name || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, dep_name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Age"
                    value={crudPayload.age || ''}
                    onChange={e => setCrudPayload({ ...crudPayload, age: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                  <select
                    value={crudPayload.sex || 'Female'}
                    onChange={e => setCrudPayload({ ...crudPayload, sex: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded-lg text-xs text-slate-500 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-lg text-xs transition"
                >
                  Save Changes
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-6 text-center border-t border-slate-800 text-xs font-mono mt-auto" id="main_footer">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 Smart Food Waste Management & Redistribution System. Empowering global charities with technical sustainability.</p>
          <div className="flex justify-center space-x-4 text-slate-500">
            <span>MySQL 8.3 &amp; Tomcat 10 compliant</span>
            <span>•</span>
            <span>Designed with React 19 &amp; Tailwind CSS</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
