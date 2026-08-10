import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, '../db/database.json');

// Ensure db directory exists
const dbDir = path.dirname(DB_FILE);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initial Data Schema structure
const initialData = {
  users: [],
  students: [],
  teachers: [],
  classes: [],
  subjects: [],
  timetables: [],
  attendance: [],
  exams: [],
  marks: [],
  fees: [],
  notices: []
};

// Database utility class providing SQL-like collection helper methods
class JSONDatabase {
  constructor() {
    this.filePath = DB_FILE;
    this.data = { ...initialData };
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const fileContent = fs.readFileSync(this.filePath, 'utf-8');
        this.data = JSON.parse(fileContent);
        // Ensure all keys exist
        Object.keys(initialData).forEach(key => {
          if (!this.data[key]) this.data[key] = [];
        });
      } else {
        this.save();
      }
    } catch (err) {
      console.error('Error loading database file, resetting:', err);
      this.data = { ...initialData };
      this.save();
    }
  }

  save() {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving database:', err);
    }
  }

  // Collection methods
  getCollection(name) {
    if (!this.data[name]) {
      this.data[name] = [];
    }
    return this.data[name];
  }

  find(collectionName, predicate = () => true) {
    const list = this.getCollection(collectionName);
    return list.filter(predicate);
  }

  findOne(collectionName, predicate) {
    const list = this.getCollection(collectionName);
    return list.find(predicate) || null;
  }

  findById(collectionName, id) {
    const list = this.getCollection(collectionName);
    return list.find(item => String(item.id) === String(id)) || null;
  }

  insert(collectionName, item) {
    const list = this.getCollection(collectionName);
    const newItem = {
      id: item.id || Date.now().toString() + Math.random().toString(36).substring(2, 7),
      createdAt: new Date().toISOString(),
      ...item
    };
    list.push(newItem);
    this.save();
    return newItem;
  }

  update(collectionName, predicate, updates) {
    const list = this.getCollection(collectionName);
    let updatedCount = 0;
    const updatedItems = [];

    this.data[collectionName] = list.map(item => {
      if (predicate(item)) {
        updatedCount++;
        const updated = { ...item, ...updates, updatedAt: new Date().toISOString() };
        updatedItems.push(updated);
        return updated;
      }
      return item;
    });

    if (updatedCount > 0) {
      this.save();
    }
    return updatedItems;
  }

  updateById(collectionName, id, updates) {
    const items = this.update(collectionName, item => String(item.id) === String(id), updates);
    return items[0] || null;
  }

  delete(collectionName, predicate) {
    const list = this.getCollection(collectionName);
    const initialLen = list.length;
    this.data[collectionName] = list.filter(item => !predicate(item));
    const deletedCount = initialLen - this.data[collectionName].length;

    if (deletedCount > 0) {
      this.save();
    }
    return deletedCount;
  }

  deleteById(collectionName, id) {
    return this.delete(collectionName, item => String(item.id) === String(id));
  }

  reset() {
    this.data = JSON.parse(JSON.stringify(initialData));
    this.save();
  }

  clearCollection(collectionName) {
    this.data[collectionName] = [];
    this.save();
    return true;
  }
}

export const db = new JSONDatabase();
