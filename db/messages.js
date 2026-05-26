import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import db from '../firebase.js';

export const fetchAllItems = async () => {
  const querySnapshot = await getDocs(collection(db, 'items'));

  return querySnapshot.docs.map((document) => ({
    id: document.id,
    ...document.data(),
  }));
};
export const fetchItemById = async (id) => {
  const itemSnapshot = await getDoc(doc(db, 'items', id));

  if (!itemSnapshot.exists()) {
    return null;
  }

  return {
    id: itemSnapshot.id,
    ...itemSnapshot.data(),
  };
};
