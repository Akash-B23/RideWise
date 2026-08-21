const express = require('express');
const cors = require('cors');
const ridesRoutes = require('./routes/rides.routes');
const historyRoutes = require('./routes/history.routes');
const providersRoutes = require('./routes/providers.routes');
const recommendationRoutes = require('./routes/recommendation.routes');
const evaluationRoutes = require('./routes/evaluation.routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ data: { status: 'ok' } });
});

app.use('/api/rides', ridesRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/providers', providersRoutes);
app.use('/api/recommendation', recommendationRoutes);
app.use('/api/evaluation', evaluationRoutes);

app.use(errorHandler);

module.exports = app;
