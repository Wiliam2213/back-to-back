import { retrieveMandatoryEnvironmentVariable } from '@util';
import cors from 'cors';
import express, { json } from 'express';
import { createRoutes } from './routes';

const expressApp = express();

expressApp.use(cors());
expressApp.use(json());

createRoutes(expressApp);

const port = Number(retrieveMandatoryEnvironmentVariable('MNZ_MB_PORT'));

expressApp.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
