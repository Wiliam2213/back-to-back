import {
  validateCreatePixBillingRequestBody,
  CreatePixBillingRequestBody,
  CreatePixBillingResponseBody,
} from './schema';
import { Request, Response, Express } from 'express';
import {
  retrieveAuthenticationToken,
  axiosInstance,
  CobrancaImediataRequestPayload,
  CobrancaImediataResponsePayload,
  ErrorResponsePayload,
} from './bancoInter';
import { retrieveMandatoryEnvironmentVariable } from '@util';
import QRCode from 'qrcode';

const routePath = '/create-pix-billing';

const chavePix = retrieveMandatoryEnvironmentVariable('MNZ_MB_BANCO_INTER_CHAVE_PIX');

async function createPixBillingRoute(
  request: Request<Record<string, never>, unknown, CreatePixBillingRequestBody>,
  response: Response<CreatePixBillingResponseBody>
) {
  const { valor, cpf, cnpj, nome } = request.body;
  const authenticationToken = await retrieveAuthenticationToken();

  const payload: CobrancaImediataRequestPayload = {
    calendario: {
      expiracao: 3600,
    },
    devedor: {
      cpf,
      cnpj,
      nome,
    },
    valor: {
      original: valor.toFixed(2),
      modalidadeAlteracao: 0,
    },
    chave: chavePix,
    solicitacaoPagador: 'Mercado Net Zero - Aquisição de créditos de carbono',
  };

  const headers = {
    Authorization: `Bearer ${authenticationToken}`,
    'Content-Type': 'application/json',
  };

  await axiosInstance
    .post<CobrancaImediataResponsePayload | ErrorResponsePayload>('/pix/v2/cob', payload, {
      headers,
    })
    .then((bancoInterApiResponse) => {
      if (bancoInterApiResponse.status >= 400 && bancoInterApiResponse.status < 500) {
        const errorPayload = bancoInterApiResponse.data as ErrorResponsePayload;
        throw new Error(
          `Error while generating PIX billing through banco Inter API.\nStatus received: ${bancoInterApiResponse.status}\nPayload received: ${JSON.stringify(errorPayload)}`
        );
      }
      return bancoInterApiResponse;
    })
    .then((bancoInterApiResponse) => {
      const { pixCopiaECola } = bancoInterApiResponse.data as CobrancaImediataResponsePayload;

      return QRCode.toBuffer(pixCopiaECola, {
        type: 'png',
        width: 800,
      })
        .then((buffer) => buffer.toString('base64'))
        .then((qrCode) => {
          response.status(201).json({ pixCopiaECola, qrCode });
        });
    })
    .catch((error) => {
      console.error(`Error while integrating with banco Inter to generate PIX billing.`, error);
      response.status(500).send();
    });
}

function createRoute(express: Express) {
  express.post(routePath, validateCreatePixBillingRequestBody, createPixBillingRoute);
}

export { createRoute };
