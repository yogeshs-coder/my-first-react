import React, { useState, useEffect } from 'react';

// Main App component
const App = () => {
  // Hardcoded dummy data to simulate a database.
  const initialData = {
    users: [
      { id: 'student1', email: 'student@example.com', password: 'password123', role: 'student', name: 'Alice Student', savedArticles: ['article1', 'article3'] },
      { id: 'admin1', email: 'admin@example.com', password: 'password123', role: 'admin', name: 'Bob Admin' },
      { id: 'guest1', email: 'guest@example.com', password: 'password123', role: 'guest', name: 'Charles Guest' },
    ],
    scholarships: [
      { id: 'sch1', title: 'National Merit Scholarship', amount: 5000, deadline: '2024-12-31', eligibility: 'High school seniors with GPA > 3.5', link: '#', category: 'General', state: 'National' },
      { id: 'sch2', title: 'STEM Scholars Program', amount: 10000, deadline: '2025-01-15', eligibility: 'Students majoring in STEM fields', link: '#', category: 'STEM', state: 'California' },
      { id: 'sch3', title: 'Art & Design Grant', amount: 2500, deadline: '2025-02-01', eligibility: 'Students pursuing a degree in Fine Arts', link: '#', category: 'Arts', state: 'New York' },
    ],
    updates: [
      { id: 'upd1', title: 'Changes to FAFSA Process for 2025', content: 'The new FAFSA form will be available starting in December...', date: '2024-10-26' },
      { id: 'upd2', title: 'New University Ranking System Announced', content: 'A new global university ranking system has been launched...', date: '2024-10-25' },
    ],
    exams: [
      { id: 'exm1', title: 'SAT Registration Deadline', date: '2024-11-20', syllabus: 'Mathematics, Reading, and Writing sections.', link: '#' },
      { id: 'exm2', title: 'ACT Test Date', date: '2024-12-14', syllabus: 'English, Math, Reading, and Science sections.', link: '#' },
    ],
    articles: [
      { id: 'article1', title: 'How to Write a Stellar College Essay', author: 'Bob Admin', date: '2024-10-20', content: 'The college essay is a crucial part of your application. Here are some tips to make it shine...', comments: [] },
      { id: 'article2', title: 'Navigating Your First Year of University', author: 'Bob Admin', date: '2024-10-15', content: 'Your first year can be overwhelming. This guide will help you...', comments: [] },
      { id: 'article3', title: 'The Importance of Extracurricular Activities', author: 'Bob Admin', date: '2024-10-10', content: 'Extracurriculars are not just for fun; they demonstrate your passion and commitment...', comments: [] },
    ],
    universityInquiries: [
      { id: 'inq1', studentId: 'student1', university: 'Stanford University', subject: 'Application process for CS', message: 'I have a question regarding the GPA requirements...', status: 'open', replies: [] },
    ],
  };

  const [data, setData] = useState(initialData);
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('home');
  const [activeArticle, setActiveArticle] = useState(null);
  const [activeInquiry, setActiveInquiry] = useState(null);
  const [loading, setLoading] = useState(false);

  // --- Auth & User Management ---
  const handleLogin = (email, password) => {
    setLoading(true);
    setTimeout(() => {
      const foundUser = data.users.find(u => u.email === email && u.password === password); // Simple password check, no hashing.
      if (foundUser) {
        setUser(foundUser);
        setPage('dashboard');
      } else {
        alert('Invalid email or password.');
      }
      setLoading(false);
    }, 500); // Simulate API delay
  };

  const handleSignup = (email, password) => {
    setLoading(true);
    setTimeout(() => {
      if (data.users.find(u => u.email === email)) {
        alert('User with this email already exists.');
      } else {
        const newUser = { id: `user${Date.now()}`, email, password, role: 'student', name: 'New Student', savedArticles: [] };
        setData(prev => ({ ...prev, users: [...prev.users, newUser] }));
        setUser(newUser);
        setPage('dashboard');
        alert('Signup successful!');
      }
      setLoading(false);
    }, 500);
  };

  const handleLogout = () => {
    setUser(null);
    setPage('home');
  };

  const handleUpdateProfile = (newProfile) => {
    // In a real app, this would be an API call.
    setUser(prev => ({ ...prev, ...newProfile }));
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === user.id ? { ...u, ...newProfile } : u)
    }));
  };

  // --- Admin CRUD Operations ---
  const handleDeleteItem = (type, id) => {
    const isConfirmed = window.confirm(`Are you sure you want to delete this ${type}?`);
    if (isConfirmed) {
      setData(prev => ({
        ...prev,
        [type]: prev[type].filter(item => item.id !== id)
      }));
    }
  };

  const handleSaveItem = (type, item) => {
    if (item.id) { // Update
      setData(prev => ({
        ...prev,
        [type]: prev[type].map(i => i.id === item.id ? item : i)
      }));
    } else { // Create
      const newItem = { ...item, id: `${type.slice(0, 3)}${Date.now()}` };
      setData(prev => ({ ...prev, [type]: [...prev[type], newItem] }));
    }
  };

  const handleToggleUserStatus = (id) => {
    const isConfirmed = window.confirm('Are you sure you want to change this user\'s status?');
    if (isConfirmed) {
      setData(prev => ({
        ...prev,
        users: prev.users.map(u => u.id === id ? { ...u, status: u.status === 'blocked' ? 'active' : 'blocked' } : u)
      }));
    }
  };

  // --- Student Dashboard Logic ---
  const handleSaveArticle = (articleId) => {
    if (!user) return;
    const isSaved = user.savedArticles.includes(articleId);
    const newSavedArticles = isSaved
      ? user.savedArticles.filter(id => id !== articleId)
      : [...user.savedArticles, articleId];

    handleUpdateProfile({ savedArticles: newSavedArticles });
  };

  // --- UI Components ---
  const Navbar = () => (
    <nav className="bg-white shadow-lg fixed w-full z-10 top-0">
      <div className="container mx-auto px-6 py-3 flex justify-between items-center">
        <div className="text-2xl font-bold text-gray-800">EduConnect</div>
        <div className="flex space-x-4">
          <NavItem pageName="home" label="Home" />
          <NavItem pageName="scholarships" label="Scholarships" />
          <NavItem pageName="updates" label="Education Updates" />
          <NavItem pageName="exams" label="Exams" />
          <NavItem pageName="university-portal" label="University Portal" />
          <NavItem pageName="articles" label="Articles" />
          {user ? (
            <>
              <NavItem pageName="dashboard" label="Dashboard" />
              <button onClick={handleLogout} className="text-gray-600 hover:text-gray-900 transition-colors duration-300">Logout</button>
            </>
          ) : (
            <NavItem pageName="login" label="Login/Signup" />
          )}
        </div>
      </div>
    </nav>
  );

  const NavItem = ({ pageName, label }) => (
    <button
      onClick={() => setPage(pageName)}
      className={`text-gray-600 hover:text-gray-900 transition-colors duration-300 ${page === pageName ? 'text-blue-600 font-bold' : ''}`}
    >
      {label}
    </button>
  );

  const Home = () => (
    <div className="bg-blue-500 text-white py-20 px-6 text-center rounded-xl">
      <h1 className="text-4xl md:text-6xl font-extrabold mb-4">Your Future Starts Here.</h1>
      <p className="text-xl md:text-2xl font-light mb-8">Discover scholarships, stay updated, and connect with universities.</p>
      <div className="flex justify-center space-x-4">
        <button onClick={() => setPage('scholarships')} className="bg-white text-blue-500 px-6 py-3 rounded-full font-bold shadow-lg hover:bg-gray-100 transition-colors">Find Scholarships</button>
        <button onClick={() => setPage('login')} className="bg-transparent border border-white px-6 py-3 rounded-full font-bold hover:bg-white hover:text-blue-500 transition-colors">Join Us</button>
      </div>

      <div className="mt-20 grid md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-lg text-gray-800">
          <h3 className="text-2xl font-bold mb-2">Latest Scholarships</h3>
          {data.scholarships.slice(0, 3).map(sch => (
            <p key={sch.id} className="text-lg font-medium">{sch.title}</p>
          ))}
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg text-gray-800">
          <h3 className="text-2xl font-bold mb-2">Education Updates</h3>
          {data.updates.slice(0, 3).map(upd => (
            <p key={upd.id} className="text-lg font-medium">{upd.title}</p>
          ))}
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg text-gray-800">
          <h3 className="text-2xl font-bold mb-2">Upcoming Exams</h3>
          {data.exams.slice(0, 3).map(exm => (
            <p key={exm.id} className="text-lg font-medium">{exm.title}</p>
          ))}
        </div>
      </div>
    </div>
  );

  const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e) => {
      e.preventDefault();
      handleLogin(email, password);
    };

    const handleSignupSubmit = (e) => {
      e.preventDefault();
      handleSignup(email, password);
    };

    return (
      <div className="bg-gray-100 p-8 rounded-xl shadow-lg w-full max-w-md mx-auto">
        <h2 className="text-3xl font-bold text-center mb-6">Login or Sign Up</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md font-semibold hover:bg-blue-700 transition-colors">Login</button>
          <button onClick={handleSignupSubmit} className="w-full bg-green-600 text-white py-2 rounded-md font-semibold hover:bg-green-700 transition-colors">Sign Up</button>
        </form>
        {loading && <p className="text-center mt-4">Loading...</p>}
      </div>
    );
  };

  const Dashboard = () => {
    return (
      <div className="mt-10">
        <h1 className="text-4xl font-bold mb-6">Welcome, {user?.name}!</h1>
        {user?.role === 'student' && <StudentDashboard />}
        {user?.role === 'admin' && <AdminDashboard />}
      </div>
    );
  };

  const StudentDashboard = () => (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-2xl font-bold mb-4">Personalized Scholarship Suggestions</h3>
        <p>Based on your profile, we recommend the following:</p>
        <ul className="list-disc list-inside mt-2">
          {data.scholarships.slice(0, 2).map(sch => (
            <li key={sch.id}>{sch.title} - ${sch.amount}</li>
          ))}
        </ul>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-2xl font-bold mb-4">Exam Reminders</h3>
        <ul className="list-disc list-inside mt-2">
          {data.exams.slice(0, 2).map(exm => (
            <li key={exm.id}>{exm.title} - {exm.date}</li>
          ))}
        </ul>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-2xl font-bold mb-4">Saved Articles</h3>
        {user.savedArticles.length > 0 ? (
          <ul className="list-disc list-inside mt-2">
            {user.savedArticles.map(articleId => {
              const article = data.articles.find(a => a.id === articleId);
              return article ? <li key={article.id}>{article.title}</li> : null;
            })}
          </ul>
        ) : (
          <p>You haven't saved any articles yet.</p>
        )}
      </div>
    </div>
  );

  const AdminDashboard = () => {
    const [editItem, setEditItem] = useState(null);
    const [editType, setEditType] = useState(null);

    const ItemList = ({ type }) => (
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-2xl font-bold mb-4">{type.charAt(0).toUpperCase() + type.slice(1)}</h3>
        <button onClick={() => { setEditType(type); setEditItem({}); }} className="mb-4 bg-blue-600 text-white px-4 py-2 rounded-md">Create New</button>
        <ul className="space-y-2">
          {data[type].map(item => (
            <li key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-md">
              <span>{item.title}</span>
              <div className="flex space-x-2">
                <button onClick={() => { setEditType(type); setEditItem(item); }} className="text-blue-500 hover:text-blue-700">Edit</button>
                <button onClick={() => handleDeleteItem(type, item.id)} className="text-red-500 hover:text-red-700">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    );

    const EditForm = () => {
      const [form, setForm] = useState(editItem);

      const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
      };

      const handleSubmit = (e) => {
        e.preventDefault();
        handleSaveItem(editType, form);
        setEditItem(null);
        setEditType(null);
      };

      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-xl">
            <h2 className="text-2xl font-bold mb-4">Edit {editType.slice(0, -1)}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {Object.keys(form).map(key => (
                <div key={key}>
                  {key !== 'id' && (
                    <>
                      <label className="block text-sm font-medium text-gray-700 capitalize">{key}</label>
                      <input type="text" name={key} value={form[key] || ''} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" />
                    </>
                  )}
                </div>
              ))}
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => { setEditItem(null); setEditType(null); }} className="bg-gray-300 text-gray-800 px-4 py-2 rounded-md">Cancel</button>
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md">Save</button>
              </div>
            </form>
          </div>
        </div>
      );
    };

    return (
      <div className="space-y-8">
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-2xl font-bold mb-4">User Management</h3>
          <ul className="space-y-2">
            {data.users.map(u => (
              <li key={u.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-md">
                <span>{u.name} ({u.role})</span>
                {u.role !== 'admin' && (
                  <button onClick={() => handleToggleUserStatus(u.id)} className={`px-2 py-1 rounded-full text-xs font-bold ${u.status === 'blocked' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                    {u.status === 'blocked' ? 'Unblock' : 'Block'}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
        <ItemList type="scholarships" />
        <ItemList type="updates" />
        <ItemList type="exams" />
        <ItemList type="articles" />
        {editItem && <EditForm />}
      </div>
    );
  };

  const Scholarships = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ category: '', state: '' });

    const filteredScholarships = data.scholarships.filter(sch => {
      const matchSearch = sch.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory = filters.category === '' || sch.category === filters.category;
      const matchState = filters.state === '' || sch.state === filters.state;
      return matchSearch && matchCategory && matchState;
    });

    return (
      <div className="mt-10">
        <h1 className="text-4xl font-bold mb-6">Scholarships</h1>
        <div className="bg-white p-6 rounded-xl shadow-lg mb-8">
          <div className="flex space-x-4 mb-4">
            <input type="text" placeholder="Search scholarships..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1 p-2 rounded-md border" />
            <select value={filters.category} onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))} className="p-2 rounded-md border">
              <option value="">All Categories</option>
              <option value="General">General</option>
              <option value="STEM">STEM</option>
              <option value="Arts">Arts</option>
            </select>
            <select value={filters.state} onChange={(e) => setFilters(prev => ({ ...prev, state: e.target.value }))} className="p-2 rounded-md border">
              <option value="">All States</option>
              <option value="National">National</option>
              <option value="California">California</option>
              <option value="New York">New York</option>
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {filteredScholarships.length > 0 ? (
            filteredScholarships.map(sch => (
              <div key={sch.id} className="bg-white p-6 rounded-xl shadow-lg">
                <h3 className="text-2xl font-bold text-blue-600 mb-2">{sch.title}</h3>
                <p><strong>Amount:</strong> ${sch.amount}</p>
                <p><strong>Deadline:</strong> {sch.deadline}</p>
                <p><strong>Eligibility:</strong> {sch.eligibility}</p>
                <a href={sch.link} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline mt-2 inline-block">Apply Now</a>
              </div>
            ))
          ) : (
            <p className="col-span-2 text-center text-gray-500">No scholarships match your criteria.</p>
          )}
        </div>
      </div>
    );
  };

  const Updates = () => (
    <div className="mt-10">
      <h1 className="text-4xl font-bold mb-6">Education Updates</h1>
      <div className="space-y-6">
        {data.updates.map(upd => (
          <div key={upd.id} className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-2xl font-bold mb-2">{upd.title}</h3>
            <p className="text-sm text-gray-500">{upd.date}</p>
            <p className="mt-2 text-gray-700">{upd.content}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const Exams = () => (
    <div className="mt-10">
      <h1 className="text-4xl font-bold mb-6">Upcoming Exams</h1>
      <div className="space-y-6">
        {data.exams.map(exm => (
          <div key={exm.id} className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-2xl font-bold mb-2">{exm.title}</h3>
            <p><strong>Date:</strong> {exm.date}</p>
            <p><strong>Syllabus:</strong> {exm.syllabus}</p>
            <a href={exm.link} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline mt-2 inline-block">Learn More</a>
          </div>
        ))}
      </div>
    </div>
  );

  const UniversityPortal = () => {
    const handleNewInquiry = (e) => {
      e.preventDefault();
      const form = e.target;
      const newInquiry = {
        id: `inq${Date.now()}`,
        studentId: user.id,
        university: form.university.value,
        subject: form.subject.value,
        message: form.message.value,
        status: 'open',
        replies: []
      };
      setData(prev => ({ ...prev, universityInquiries: [...prev.universityInquiries, newInquiry] }));
      form.reset();
      alert('Inquiry submitted!');
    };

    const handleReply = (inquiryId, replyText) => {
      const isConfirmed = window.confirm('Are you sure you want to send this reply?');
      if (isConfirmed) {
        setData(prev => ({
          ...prev,
          universityInquiries: prev.universityInquiries.map(inq =>
            inq.id === inquiryId ? { ...inq, replies: [...inq.replies, { sender: user.role, text: replyText, date: new Date().toLocaleDateString() }] } : inq
          )
        }));
      }
    };

    return (
      <div className="mt-10">
        <h1 className="text-4xl font-bold mb-6">University Inquiry Portal</h1>
        {user?.role === 'student' && (
          <div className="bg-white p-6 rounded-xl shadow-lg mb-8">
            <h2 className="text-2xl font-bold mb-4">Post a New Inquiry</h2>
            <form onSubmit={handleNewInquiry} className="space-y-4">
              <input name="university" type="text" placeholder="University Name" required className="block w-full rounded-md border p-2" />
              <input name="subject" type="text" placeholder="Subject" required className="block w-full rounded-md border p-2" />
              <textarea name="message" placeholder="Your question..." rows="4" required className="block w-full rounded-md border p-2"></textarea>
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md font-semibold">Submit Inquiry</button>
            </form>
          </div>
        )}

        <h2 className="text-2xl font-bold mb-4">Your Inquiries</h2>
        <div className="space-y-6">
          {data.universityInquiries.filter(inq => user?.role === 'admin' || inq.studentId === user?.id).map(inq => (
            <div key={inq.id} className="bg-white p-6 rounded-xl shadow-lg cursor-pointer" onClick={() => setActiveInquiry(inq)}>
              <h3 className="text-xl font-bold mb-2">{inq.subject}</h3>
              <p className="text-sm text-gray-500">University: {inq.university} | Status: {inq.status}</p>
            </div>
          ))}
        </div>
        {activeInquiry && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-xl">
              <h2 className="text-2xl font-bold mb-4">{activeInquiry.subject}</h2>
              <p className="mb-4">{activeInquiry.message}</p>
              <div className="border-t border-gray-200 pt-4 space-y-4 max-h-60 overflow-y-auto">
                {activeInquiry.replies.map((reply, index) => (
                  <div key={index} className="bg-gray-100 p-3 rounded-md">
                    <p className="text-sm font-semibold">{reply.sender} replied:</p>
                    <p>{reply.text}</p>
                  </div>
                ))}
              </div>
              {(user?.role === 'admin' || activeInquiry.studentId === user?.id) && (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  handleReply(activeInquiry.id, e.target.reply.value);
                  e.target.reset();
                }} className="mt-4">
                  <textarea name="reply" placeholder="Write a reply..." rows="2" required className="block w-full rounded-md border p-2"></textarea>
                  <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md font-semibold mt-2">Reply</button>
                </form>
              )}
              <button onClick={() => setActiveInquiry(null)} className="bg-gray-300 text-gray-800 px-4 py-2 rounded-md mt-4">Close</button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const Articles = () => {
    const handleAddComment = (articleId, comment) => {
      if (!user) {
        alert('Please login to comment.');
        return;
      }
      const newComment = { author: user.name, text: comment };
      setData(prev => ({
        ...prev,
        articles: prev.articles.map(article =>
          article.id === articleId ? { ...article, comments: [...article.comments, newComment] } : article
        )
      }));
    };

    return (
      <div className="mt-10">
        <h1 className="text-4xl font-bold mb-6">Articles</h1>
        {activeArticle ? (
          <ArticleDetail article={activeArticle} onComment={handleAddComment} />
        ) : (
          <div className="space-y-6">
            {data.articles.map(article => (
              <div key={article.id} className="bg-white p-6 rounded-xl shadow-lg cursor-pointer" onClick={() => setActiveArticle(article)}>
                <h3 className="text-2xl font-bold text-blue-600">{article.title}</h3>
                <p className="text-sm text-gray-500">By {article.author} on {article.date}</p>
                <p className="mt-2 line-clamp-3 text-gray-700">{article.content}</p>
                <div className="flex items-center space-x-2 mt-4">
                  {user && (
                    <button onClick={(e) => { e.stopPropagation(); handleSaveArticle(article.id); }} className={`p-2 rounded-full ${user.savedArticles.includes(article.id) ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm4 1h6v2H7V6zm0 4h6v2H7v-2z" clipRule="evenodd" /></svg>
                    </button>
                  )}
                  <button onClick={(e) => { e.stopPropagation(); setActiveArticle(article); }} className="text-blue-500 hover:underline">Read More</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const ArticleDetail = ({ article, onComment }) => {
    const [commentText, setCommentText] = useState('');

    const handleSubmitComment = (e) => {
      e.preventDefault();
      onComment(article.id, commentText);
      setCommentText('');
    };

    return (
      <div className="bg-white p-8 rounded-xl shadow-lg">
        <button onClick={() => setActiveArticle(null)} className="text-blue-500 hover:underline mb-4">← Back to Articles</button>
        <h1 className="text-4xl font-bold mb-2 text-blue-600">{article.title}</h1>
        <p className="text-sm text-gray-500 mb-4">By {article.author} on {article.date}</p>
        <div className="prose max-w-none text-gray-700">
          <p>{article.content}</p>
          <div className="w-full flex justify-center py-4">
          <img src="https://placehold.co/600x400/292F36/FFF?text=Article+Image" alt="Article image" className="rounded-xl shadow-md" />
          </div>
        </div>
        <div className="mt-8 border-t pt-8">
          <h3 className="text-2xl font-bold mb-4">Comments</h3>
          <div className="space-y-4 mb-4">
            {article.comments.map((comment, index) => (
              <div key={index} className="bg-gray-100 p-4 rounded-md">
                <p className="font-semibold">{comment.author}</p>
                <p className="text-sm text-gray-600">{comment.text}</p>
              </div>
            ))}
          </div>
          {user && (
            <form onSubmit={handleSubmitComment}>
              <textarea value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Write a comment..." rows="3" className="w-full rounded-md border p-2"></textarea>
              <button type="submit" className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-md font-semibold">Post Comment</button>
            </form>
          )}
        </div>
      </div>
    );
  };

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <Home />;
      case 'scholarships':
        return <Scholarships />;
      case 'updates':
        return <Updates />;
      case 'exams':
        return <Exams />;
      case 'university-portal':
        return <UniversityPortal />;
      case 'articles':
        return <Articles />;
      case 'login':
        return <Login />;
      case 'dashboard':
        return user ? <Dashboard /> : <Login />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="font-sans min-h-screen bg-gray-50 pb-20">
      <script src="https://cdn.tailwindcss.com"></script>
      <Navbar />
      <main className="pt-20 p-6 container mx-auto">
        {renderPage()}
      </main>
    </div>
  );
};

export default App;
