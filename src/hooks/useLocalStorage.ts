import { useState, useEffect } from 'react';
import { saveData, getData } from '../utils/localStorage';

/**
 * React Hook للتعامل مع localStorage
 * @param key - مفتاح التخزين في localStorage
 * @param initialValue - القيمة الابتدائية إذا لم توجد قيمة مخزنة
 * @returns [القيمة الحالية, دالة لتحديث القيمة]
 */
function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  // حالة لتخزين القيمة الحالية
  const [storedValue, setStoredValue] = useState<T>(() => {
    return getData<T>(key, initialValue);
  });

  // دالة لتحديث القيمة في state و localStorage
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // تحقق إذا كانت القيمة هي دالة
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      
      // حفظ في React state
      setStoredValue(valueToStore);
      
      // حفظ في localStorage
      saveData(key, valueToStore);
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  // تحديث القيمة إذا تغير المفتاح
  useEffect(() => {
    setStoredValue(getData<T>(key, initialValue));
  }, [key, initialValue]);

  return [storedValue, setValue];
}

export default useLocalStorage;
