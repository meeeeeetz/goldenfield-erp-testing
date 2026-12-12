const express = require('express');
const router = express.Router();
const ReceiptIssueController = require('../../Controllers/main-sales-and-marketing-controller/issue-receipt-controller');
const pool = require('../../config/database');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const { authenticateToken, requireModulePermission } = require('../../middleware/authMiddleware');

const controller = new ReceiptIssueController(pool);

router.get('/template', async (req, res) => {
  try {
    const csv = controller.getTemplate();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=receipt_issues_template.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.use(authenticateToken);
router.use(requireModulePermission('sales-receipt-issuance'));

router.post('/', async (req, res) => {
  try {
    const result = await controller.createReceiptIssue({ ...req.body, created_by: req.user?.id || null });
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/batch', async (req, res) => {
  try {
    const receipts = req.body.receipts;
    if (!Array.isArray(receipts)) {
      return res.status(400).json({ error: 'Receipts must be an array' });
    }
    const result = await controller.createReceiptIssuesBatch(receipts, req.user?.id || null);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/pay', async (req, res) => {
  try {
    const { receipts, payments } = req.body || {};
    const result = await controller.payReceipts(receipts, payments, req.user?.id || null);
    res.status(201).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
});

router.get('/payments', async (req, res) => {
  try {
    const payments = await controller.getReceiptPayments();
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/unapplied', async (req, res) => {
  try {
    const unapplied = await controller.getUnappliedPayments(req.query.customer);
    res.json(unapplied);
  } catch (error) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
});

router.get('/payment-allocations', async (req, res) => {
  try {
    const allocations = await controller.getReceiptPaymentAllocations();
    res.json(allocations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const receipts = await controller.getAllReceiptIssues();
    res.json(receipts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/next-si', async (req, res) => {
  try {
    const nextSi = await controller.getNextSINumber();
    res.json({ si_number: nextSi });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/aggregated', async (req, res) => {
  try {
    const receipts = await controller.getAggregatedReceipts();
    res.json(receipts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/pending-receivables', async (req, res) => {
  try {
    const receivables = await controller.getPendingReceivables();
    res.json(receivables);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/customers', async (req, res) => {
  try {
    const customers = await controller.getCustomerList();
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/check-balance', async (req, res) => {
  try {
    const { customer, status } = req.query;
    if (!customer) {
      return res.status(400).json({ error: 'Customer is required' });
    }
    const result = await controller.getCheckBalance(customer, status || 'all');
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:siNumber/void', async (req, res) => {
  try {
    const success = await controller.voidReceipt(req.params.siNumber);
    if (!success) {
      return res.status(404).json({ error: 'Receipt not found' });
    }
    res.json({ message: 'Receipt voided successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/monthly-sales', async (req, res) => {
  try {
    const sales = await controller.getMonthlySales();
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/sales-comparison', async (req, res) => {
  try {
    const comparison = await controller.getSalesComparison();
    res.json(comparison);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/eggs-comparison', async (req, res) => {
  try {
    const comparison = await controller.getEggsComparison();
    res.json(comparison);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/avg-order-value', async (req, res) => {
  try {
    const result = await controller.getMonthlyAverageOrderValue();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/active-customers', async (req, res) => {
  try {
    const result = await controller.getMonthlyActiveCustomers();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/sales-trends', async (req, res) => {
  try {
    const result = await controller.getLast6MonthsSalesTrends();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/top-products', async (req, res) => {
  try {
    const result = await controller.getTopProductsCurrentMonth();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/top-customers', async (req, res) => {
  try {
    const result = await controller.getTopCustomersCurrentMonth();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/weekly-schedule', async (req, res) => {
  try {
    const schedule = await controller.getWeeklySchedule();
    res.json(schedule);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/today-eggs-sold', async (req, res) => {
  try {
    const totals = await controller.getTodayEggsSold();
    res.json(totals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/weekly-schedule', async (req, res) => {
  try {
    const { schedule } = req.body;
    if (!Array.isArray(schedule)) {
      return res.status(400).json({ error: 'Schedule must be an array' });
    }
    const result = await controller.saveWeeklyScheduleBatch(schedule);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/bulk-upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    let csvText = req.file.buffer.toString('utf-8');
    
    if (csvText.charCodeAt(0) === 0xFEFF) {
      csvText = csvText.slice(1);
    }
    
    const firstLine = csvText.split('\n')[0];
    if (firstLine && !firstLine.toLowerCase().includes('si_number')) {
      try {
        csvText = req.file.buffer.toString('utf-16le');
        if (csvText.charCodeAt(0) === 0xFEFF) {
          csvText = csvText.slice(1);
        }
      } catch (e) {
        csvText = req.file.buffer.toString('utf-8');
      }
    }
    
    const result = await controller.bulkUploadReceipts(csvText, req.user?.id || null);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/:siNumber/pdf', async (req, res) => {
  try {
    const result = await controller.generateReceiptPdf(req.params.siNumber);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.buffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:siNumber', async (req, res) => {
  try {
    const receipts = await controller.getReceiptIssuesBySiNumber(req.params.siNumber);
    res.json(receipts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/preview-pdf', async (req, res) => {
  try {
    const result = await controller.generateReceiptPreviewPdf(req.body);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${result.filename}"`);
    res.send(result.buffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
