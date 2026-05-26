const express = require('express');
const db = require('./firebase.js');

const router = express.Router();
const COLLECTION_NAME = process.env.FIRESTORE_COLLECTION || 'messages';

function formatPost(doc) {
  const data = doc.data();
  const createdAt = data.createdAt;
  const createdAtIso = createdAt
    ? typeof createdAt.toDate === 'function'
      ? createdAt.toDate().toISOString()
      : new Date(createdAt).toISOString()
    : null;

  return {
    id: doc.id,
    name: data.name || data.username || 'Anonymous',
    message: data.message,
    createdAt: createdAtIso,
  };
}

function getCollection() {
  return db.collection(COLLECTION_NAME);
}

router.get('/', async (req, res) => {
  try {
    const sort = req.query.sort === 'oldest' ? 'asc' : 'desc';
    const snapshot = await getCollection().orderBy('createdAt', sort).get();
    const posts = snapshot.docs.map(formatPost);
    res.json(posts);
  } catch (error) {
    console.error('GET /posts error', error);
    res.status(500).json({ error: 'Unable to fetch posts' });
  }
});

router.get('/recent', async (req, res) => {
  try {
    const period = req.query.period || 'day';
    const validPeriods = { hour: 1, day: 24, week: 168 };

    if (!validPeriods[period]) {
      return res.status(400).json({ error: 'Invalid period. Use hour, day, or week.' });
    }

    const hours = validPeriods[period];
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    const sort = req.query.sort === 'oldest' ? 'asc' : 'desc';

    const snapshot = await getCollection()
      .where('createdAt', '>=', cutoff)
      .orderBy('createdAt', sort)
      .get();

    const posts = snapshot.docs.map(formatPost);
    res.json(posts);
  } catch (error) {
    console.error('GET /posts/recent error', error);
    res.status(500).json({ error: 'Unable to fetch recent posts' });
  }
});

router.post('/', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const message = String(req.body.message || '').trim();

    if (!name || !message) {
      return res.status(400).json({ error: 'Name and message are required.' });
    }

    const post = {
      name,
      message,
      createdAt: new Date(),
    };

    const docRef = await getCollection().add(post);
    const createdDoc = await docRef.get();

    res.status(201).json(formatPost(createdDoc));
  } catch (error) {
    console.error('POST /posts error', error);
    res.status(500).json({ error: 'Unable to create post' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const postId = req.params.id;
    const name = req.body.name ? String(req.body.name).trim() : undefined;
    const message = req.body.message ? String(req.body.message).trim() : undefined;

    if (!name && !message) {
      return res.status(400).json({ error: 'At least one field (name or message) is required.' });
    }

    const updatePayload = {};
    if (name) updatePayload.name = name;
    if (message) updatePayload.message = message;

    const docRef = getCollection().doc(postId);
    const snapshot = await docRef.get();

    if (!snapshot.exists) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    await docRef.update(updatePayload);
    const updatedDoc = await docRef.get();
    res.json(formatPost(updatedDoc));
  } catch (error) {
    console.error('PUT /posts/:id error', error);
    res.status(500).json({ error: 'Unable to update post' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const postId = req.params.id;
    const docRef = getCollection().doc(postId);
    const snapshot = await docRef.get();

    if (!snapshot.exists) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    await docRef.delete();
    res.status(204).end();
  } catch (error) {
    console.error('DELETE /posts/:id error', error);
    res.status(500).json({ error: 'Unable to delete post' });
  }
});

module.exports = router;
