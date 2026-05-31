export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('ar-SY', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatCurrency = (amount: string | number): string => {
  const num = typeof amount === 'string' ? parseFloat(amount.replace(/,/g, '')) : amount;
  if (isNaN(num)) return amount.toString();
  return num.toLocaleString('ar-SY');
};

export const saveToLocalStorage = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

export const loadFromLocalStorage = <T>(key: string): T[] => {
  try {
    const data = localStorage.getItem(key);
    if (!data) return [];
    const parsed = JSON.parse(data);
    return parsed.map((item: T & { timestamp: string }) => ({
      ...item,
      timestamp: new Date(item.timestamp)
    }));
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return [];
  }
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch {
      document.body.removeChild(textArea);
      return false;
    }
  }
};

export const printContent = (content: string, title: string): void => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('يرجى السماح بالنوافذ المنبثقة للطباعة');
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="UTF-8">
      <title>${title}</title>
      <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
      <style>
        * { font-family: 'Cairo', sans-serif; }
        body {
          padding: 40px;
          max-width: 800px;
          margin: 0 auto;
          background: #fffef5;
          color: #1a1a1a;
          line-height: 2;
        }
        .contract-header {
          text-align: center;
          border-bottom: 2px solid #d4af37;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .contract-header h1 {
          color: #d4af37;
          font-size: 24px;
          margin: 0;
        }
        .contract-content {
          white-space: pre-wrap;
          font-size: 14px;
        }
        .contract-footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #ccc;
          display: flex;
          justify-content: space-between;
        }
        .signature-box { width: 200px; text-align: center; }
        .signature-line {
          border-top: 1px solid #000;
          margin-top: 60px;
          padding-top: 5px;
        }
        @media print { body { background: white; } }
      </style>
    </head>
    <body>
      <div class="contract-header">
        <h1>${title}</h1>
      </div>
      <div class="contract-content">${content.replace(/\n/g, '<br>')}</div>
      <div class="contract-footer">
        <div class="signature-box">
          <div class="signature-line">الطرف الأول</div>
        </div>
        <div class="signature-box">
          <div class="signature-line">الطرف الثاني</div>
        </div>
      </div>
    </body>
    </html>
  `);
  
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 500);
};