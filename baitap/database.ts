import SQLite from 'react-native-sqlite-storage';

export interface Category {
  id: number;
  name: string;
  icon?: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  img: string;
  categoryId: number;
  author?: string;
  description?: string;
  rating?: number;
  ratingCount?: number;
  stock?: number;
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  username: string;
  password?: string;
  role: 'user' | 'admin';
}

export interface Order {
  id: number;
  userId: number;
  orderDate: string;
  totalPrice: number;
  status: string;
  address: string;
  userName?: string;
}

const db = SQLite.openDatabase(
  { name: 'bookstore_final_project.db', location: 'default' },
  () => {},
  error => console.error('Error opening database:', error)
);

export const initDatabase = (callback: () => void) => {
  db.transaction(tx => {
    tx.executeSql('CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, icon TEXT)', []);
    tx.executeSql('CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, price REAL, img TEXT, categoryId INTEGER, author TEXT, description TEXT, rating REAL DEFAULT 0, ratingCount INTEGER DEFAULT 0, stock INTEGER DEFAULT 0)', []);
    tx.executeSql('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, fullName TEXT, email TEXT, username TEXT UNIQUE, password TEXT, role TEXT)', []);
    tx.executeSql('CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, userId INTEGER, orderDate TEXT, totalPrice REAL, status TEXT, address TEXT)', []);
    tx.executeSql('CREATE TABLE IF NOT EXISTS order_details (id INTEGER PRIMARY KEY AUTOINCREMENT, orderId INTEGER, productId INTEGER, quantity INTEGER, unitPrice REAL)', []);
    tx.executeSql('CREATE TABLE IF NOT EXISTS favorites (userId INTEGER, productId INTEGER, PRIMARY KEY(userId, productId))', []);

    tx.executeSql('SELECT COUNT(*) as count FROM categories', [], (_, results) => {
      if (results.rows.item(0).count === 0) {
        tx.executeSql('INSERT INTO categories (name, icon) VALUES (?, ?), (?, ?), (?, ?), (?, ?)', ['Công nghệ', '💻', 'Kinh tế', '📈', 'Văn học', '📚', 'Ngoại ngữ', '🔤']);
        tx.executeSql("INSERT INTO users (fullName, email, username, password, role) VALUES (?, ?, ?, ?, ?)", ['Quản trị viên', 'admin@store.com', 'admin', '123', 'admin']);
        tx.executeSql("INSERT INTO users (fullName, email, username, password, role) VALUES (?, ?, ?, ?, ?)", ['Khách hàng', 'user@gmail.com', 'user', '123', 'user']);

        tx.executeSql('INSERT INTO products (name, price, img, categoryId, author, description, rating, ratingCount, stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          ['Clean Code', 350000, 'https://m.media-amazon.com/images/I/41xShlnTZTL.jpg', 1, 'Robert C. Martin', 'Kỹ năng lập trình sạch.', 4.8, 15, 50]);
      }
      callback();
    });
  });
};

// --- AUTH ---
export const loginUser = (username: string, password: string): Promise<User | null> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('SELECT * FROM users WHERE username = ? AND password = ?', [username, password],
      (_, results) => {
        if (results.rows.length > 0) resolve(results.rows.item(0));
        else resolve(null);
      }, (_, err) => reject(err));
    });
  });
};

export const registerUser = (user: Omit<User, 'id'>): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('INSERT INTO users (fullName, email, username, password, role) VALUES (?, ?, ?, ?, ?)',
        [user.fullName, user.email, user.username, user.password, user.role],
        () => resolve(), (_, error) => reject(error)
      );
    });
  });
};

// --- CATEGORIES ---
export const fetchCategories = (): Promise<Category[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('SELECT * FROM categories', [], (_, results) => {
        let items = [];
        for (let i = 0; i < results.rows.length; i++) items.push(results.rows.item(i));
        resolve(items);
      }, (_, err) => reject(err));
    });
  });
};

// --- PRODUCTS ---
export const fetchProducts = (): Promise<Product[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('SELECT * FROM products ORDER BY id DESC', [], (_, results) => {
        let items = [];
        for (let i = 0; i < results.rows.length; i++) items.push(results.rows.item(i));
        resolve(items);
      }, (_, err) => reject(err));
    });
  });
};

export const fetchProductsByCategory = (catId: number): Promise<Product[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('SELECT * FROM products WHERE categoryId = ?', [catId], (_, results) => {
        let items = [];
        for (let i = 0; i < results.rows.length; i++) items.push(results.rows.item(i));
        resolve(items);
      }, (_, err) => reject(err));
    });
  });
};

export const addProduct = (p: any) => {
    return new Promise((res, rej) => {
        db.transaction(tx => {
            tx.executeSql('INSERT INTO products (name, price, img, categoryId, author, description, stock) VALUES (?,?,?,?,?,?,?)',
            [p.name, p.price, p.img, p.categoryId, p.author, p.description, p.stock], () => res(true), (_, err) => rej(err));
        });
    });
};

export const updateProduct = (p: any) => {
    return new Promise((res, rej) => {
        db.transaction(tx => {
            tx.executeSql('UPDATE products SET name=?, price=?, img=?, categoryId=?, author=?, description=?, stock=? WHERE id=?',
            [p.name, p.price, p.img, p.categoryId, p.author, p.description, p.stock, p.id], () => res(true), (_, err) => rej(err));
        });
    });
};

export const deleteProduct = (id: number) => {
    return new Promise((res, rej) => {
        db.transaction(tx => {
            tx.executeSql('DELETE FROM products WHERE id=?', [id], () => res(true), (_, err) => rej(err));
        });
    });
};

export const searchProductsByNameOrCategory = (kw: string): Promise<Product[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT p.* FROM products p JOIN categories c ON p.categoryId = c.id WHERE p.name LIKE ? OR p.author LIKE ? OR c.name LIKE ?`,
        [`%${kw}%`, `%${kw}%`, `%${kw}%`],
        (_, results) => {
          let items = [];
          for (let i = 0; i < results.rows.length; i++) items.push(results.rows.item(i));
          resolve(items);
        }, (_, error) => reject(error)
      );
    });
  });
};

// --- ORDERS ---
export const createOrderWithDetails = (userId: number, totalPrice: number, address: string, items: any[]): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'INSERT INTO orders (userId, orderDate, totalPrice, status, address) VALUES (?, ?, ?, ?, ?)',
          [userId, new Date().toLocaleString(), totalPrice, 'Chờ xác nhận', address],
          (_, result) => {
            const orderId = result.insertId;
            items.forEach(item => {
              tx.executeSql('INSERT INTO order_details (orderId, productId, quantity, unitPrice) VALUES (?, ?, ?, ?)', [orderId, item.id, item.quantity, item.price]);
              tx.executeSql('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.id]);
            });
            resolve();
          }, (_, err) => { reject(err); return false; }
        );
      });
    });
};

export const fetchUserOrders = (userId: number): Promise<Order[]> => {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql('SELECT * FROM orders WHERE userId = ? ORDER BY id DESC', [userId], (_, results) => {
          let items = [];
          for (let i = 0; i < results.rows.length; i++) items.push(results.rows.item(i));
          resolve(items);
        }, (_, err) => reject(err));
      });
    });
};

export const fetchAllOrders = (): Promise<Order[]> => {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql('SELECT o.*, u.fullName as userName FROM orders o JOIN users u ON o.userId = u.id ORDER BY o.id DESC', [],
        (_, results) => {
          let items = [];
          for (let i = 0; i < results.rows.length; i++) items.push(results.rows.item(i));
          resolve(items);
        }, (_, err) => reject(err));
      });
    });
};

export const updateOrderStatus = (orderId: number, status: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql('UPDATE orders SET status = ? WHERE id = ?', [status, orderId], () => resolve(), (_, err) => reject(err));
      });
    });
};

export const deleteOrder = (orderId: number): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql('DELETE FROM order_details WHERE orderId = ?', [orderId]);
            tx.executeSql('DELETE FROM orders WHERE id = ?', [orderId], () => resolve(), (_, err) => reject(err));
        });
    });
};

export const fetchOrderItems = (orderId: number): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(`
        SELECT od.*, p.name, p.img 
        FROM order_details od 
        JOIN products p ON od.productId = p.id 
        WHERE od.orderId = ?
      `, [orderId], (_, results) => {
        let items = [];
        for (let i = 0; i < results.rows.length; i++) items.push(results.rows.item(i));
        resolve(items);
      }, (_, err) => reject(err));
    });
  });
};

// --- FAVORITES & RATINGS ---
export const toggleFavorite = (userId: number, productId: number): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('SELECT * FROM favorites WHERE userId = ? AND productId = ?', [userId, productId], (_, results) => {
        if (results.rows.length > 0) tx.executeSql('DELETE FROM favorites WHERE userId = ? AND productId = ?', [userId, productId], () => resolve(false));
        else tx.executeSql('INSERT INTO favorites (userId, productId) VALUES (?, ?)', [userId, productId], () => resolve(true));
      }, (_, err) => { reject(err); return false; });
    });
  });
};

export const isFavorite = (userId: number, productId: number): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('SELECT * FROM favorites WHERE userId = ? AND productId = ?', [userId, productId], (_, results) => resolve(results.rows.length > 0), (_, err) => reject(err));
    });
  });
};

export const fetchUserFavorites = (userId: number): Promise<Product[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('SELECT p.* FROM products p JOIN favorites f ON p.id = f.productId WHERE f.userId = ?', [userId],
        (_, results) => {
          let items = [];
          for (let i = 0; i < results.rows.length; i++) items.push(results.rows.item(i));
          resolve(items);
        }, (_, err) => reject(err));
    });
  });
};

export const updateProductRating = (productId: number, newStar: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('SELECT rating, ratingCount FROM products WHERE id = ?', [productId], (_, results) => {
        if (results.rows.length > 0) {
          const item = results.rows.item(0);
          const newCount = (item.ratingCount || 0) + 1;
          const newRating = (((item.rating || 0) * (item.ratingCount || 0)) + newStar) / newCount;
          tx.executeSql('UPDATE products SET rating = ?, ratingCount = ? WHERE id = ?', [newRating.toFixed(1), newCount, productId], () => resolve(), (_, err) => { reject(err); return false; });
        }
      });
    });
  });
};

export const getAdminStats = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql('SELECT COUNT(*) as totalOrders, SUM(totalPrice) as totalRevenue FROM orders', [],
        (_, results) => resolve(results.rows.item(0)), (_, err) => reject(err));
      });
    });
};

export const fetchAllUsers = (): Promise<User[]> => {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql('SELECT id, fullName, email, username, role FROM users', [],
        (_, results) => {
          let items = [];
          for (let i = 0; i < results.rows.length; i++) items.push(results.rows.item(i));
          resolve(items);
        }, (_, err) => reject(err));
      });
    });
};

export const deleteUser = (userId: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('DELETE FROM users WHERE id = ?', [userId], () => resolve(), (_, err) => reject(err));
    });
  });
};

export const updateUserRole = (userId: number, role: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('UPDATE users SET role = ? WHERE id = ?', [role, userId], () => resolve(), (_, err) => reject(err));
    });
  });
};

export const updateUserProfile = (userId: number, fullName: string, email: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql('UPDATE users SET fullName = ?, email = ? WHERE id = ?', 
        [fullName, email, userId], 
        () => resolve(), 
        (_, err) => reject(err)
      );
    });
  });
};

export const getDetailedStats = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      const stats: any = {};
      tx.executeSql('SELECT COUNT(*) as totalOrders, SUM(totalPrice) as totalRevenue FROM orders', [], (_, results) => {
        stats.overview = results.rows.item(0);
        tx.executeSql('SELECT status, COUNT(*) as count FROM orders GROUP BY status', [], (_, r2) => {
          let byStatus = [];
          for (let i = 0; i < r2.rows.length; i++) byStatus.push(r2.rows.item(i));
          stats.byStatus = byStatus;
          tx.executeSql(`
            SELECT c.name as categoryName, SUM(od.quantity * od.unitPrice) as revenue 
            FROM order_details od
            JOIN products p ON od.productId = p.id
            JOIN categories c ON p.categoryId = c.id
            GROUP BY c.name
          `, [], (_, r3) => {
            let byCategory = [];
            for (let i = 0; i < r3.rows.length; i++) byCategory.push(r3.rows.item(i));
            stats.byCategory = byCategory;
            tx.executeSql(`
              SELECT p.name, SUM(od.quantity) as totalSold
              FROM order_details od
              JOIN products p ON od.productId = p.id
              GROUP BY p.id
              ORDER BY totalSold DESC
              LIMIT 5
            `, [], (_, r4) => {
              let topProducts = [];
              for (let i = 0; i < r4.rows.length; i++) topProducts.push(r4.rows.item(i));
              stats.topProducts = topProducts;
              resolve(stats);
            });
          });
        });
      });
    });
  });
};

export const getImageSource = (img: string | null) => {
  if (!img) return { uri: 'https://via.placeholder.com/150' };

  // Nếu là link web
  if (typeof img === 'string' && img.startsWith('http')) return { uri: img };

  // Nếu là đường dẫn cục bộ chuẩn
  if (typeof img === 'string' && (img.startsWith('file://') || img.startsWith('content://'))) return { uri: img };

  // Xử lý các trường hợp đường dẫn bắt đầu bằng / (phổ biến trên Android)
  if (typeof img === 'string' && img.startsWith('/')) {
    return { uri: 'file://' + img };
  }

  // Trường hợp fallback nếu là string nhưng không khớp các định dạng trên
  if (typeof img === 'string') return { uri: img };

  // Mặc định
  return { uri: 'https://via.placeholder.com/150' };
};



