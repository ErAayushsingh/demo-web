// Lead API Service for Machadalo Customer Enquiry Management Form
// Direct integration with Machadalo public API records endpoint

import { webhookService } from './webhookService';

class LeadApiService {
  getApiKey() {
    const fromStorage = localStorage.getItem('tf_machadalo_api_key');
    if (fromStorage && fromStorage.trim().length > 0) {
      return fromStorage.trim();
    }
    const fromEnv = import.meta.env.VITE_MACHADALO_API_KEY;
    if (fromEnv && fromEnv.trim().length > 0) {
      return fromEnv.trim();
    }
    return 'YOUR_API_KEY';
  }

  setApiKey(key) {
    localStorage.setItem('tf_machadalo_api_key', key.trim());
  }

  getApiUrl() {
    let url = (
      import.meta.env.VITE_MACHADALO_API_URL ||
      'https://devapi.machadalo.com/v0/ui/form-api/v1/customer-enquiry-management/customer-enquiry-form/records/'
    ).trim();
    if (!url.endsWith('/')) {
      url += '/';
    }
    return url;
  }

  formatPayload(leadData, vehicle, dealer) {
    const nowIso = new Date().toISOString();
    // Clean phone number: remove any country code/symbols if needed, or keep clean 10 digits
    const rawMobile = String(leadData.mobile || '9876543210').replace(/\D/g, '');
    const cleanPhone = rawMobile.length >= 10 ? rawMobile.slice(-10) : rawMobile;

    const leadId = leadData.external_lead_id || `LEAD-${Date.now()}`;
    const custId = leadData.external_customer_id || `CUST-${Date.now().toString().slice(-6)}`;

    return {
      'phone-number': cleanPhone,
      'created-at': nowIso,
      'last-machadalo-comment-comment': `Web enquiry for ${vehicle?.variant || 'Vehicle'} - Test Finance Portal`,
      'audio-summary': 'N/A - Direct Web Portal Submission',
      'aichat': `Interested in financing for ${vehicle?.variant || 'Vehicle'}. Loan required: ${leadData.finance_required ? 'YES' : 'NO'}.`,
      'external-lead-id': leadId,
      'customer-id': custId,
      'dealer-code': dealer?.code || 'DLR-001',
      'dealer-name': dealer?.name || 'Authorized Dealership',
      'vehicle-class': vehicle?.vehicle_class || 'Luxury SUV',
      'model': vehicle?.model || 'Test SUV 300',
      'variant': vehicle?.variant || 'Test SUV 300 4MATIC Luxury',
      'fuel-type': vehicle?.fuel_type || 'Turbo Petrol',
      'transmission': vehicle?.transmission || 'Automatic 9-Speed',
      'ex-showroom-price': String(vehicle?.ex_showroom_price || '7590000'),
      'city': leadData.city || 'Delhi',
      'pincode': leadData.pincode || '110021',
      'lead-source': leadData.lead_source || 'WEBSITE',
      'enquiry-datetime': nowIso,
      'finance-required': leadData.finance_required ? 'YES' : 'NO',
      'preferred-contact-time': leadData.preferred_contact_time || 'Immediate / Morning 10 AM - 1 PM'
    };
  }

  generateCurl(url, apiKey, payload, method = 'POST') {
    return `curl --globoff --request ${method} '${url}' \\\n  --header 'X-API-Key: ${apiKey}' \\\n  --header 'Content-Type: application/json' \\\n  --data-raw '${JSON.stringify(payload)}'`;
  }

  getLastLeadId() {
    return localStorage.getItem('tf_last_lead_id') || localStorage.getItem('tf_unified_lead_id') || null;
  }

  setLastLeadId(leadId) {
    if (leadId) {
      localStorage.setItem('tf_last_lead_id', String(leadId).trim());
    }
  }

  async submitLeadRecord(leadData, vehicle, dealer) {
    const payload = this.formatPayload(leadData, vehicle, dealer);
    const apiKey = this.getApiKey();
    const directUrl = this.getApiUrl();
    const proxyUrl = '/machadalo-proxy/v0/ui/form-api/v1/customer-enquiry-management/customer-enquiry-form/records/';

    const headers = {
      'X-API-Key': apiKey,
      'Content-Type': 'application/json'
    };

    const curl = this.generateCurl(directUrl, apiKey, payload, 'POST');

    const logEntry = {
      id: `machadalo_lead_${Date.now()}`,
      timestamp: new Date().toISOString(),
      direction: 'OUTBOUND',
      eventName: 'machadalo.lead.record.create',
      targetUrl: directUrl,
      payload,
      curl,
      status: 'DISPATCHING',
      httpCode: 0,
      latencyMs: 0,
      response: null,
      error: null
    };

    const startTime = performance.now();

    // 1. First attempt: Direct API call
    try {
      const response = await fetch(directUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      const latencyMs = Math.round(performance.now() - startTime);
      const resData = await response.json().catch(() => ({ statusText: response.statusText }));

      logEntry.httpCode = response.status;
      logEntry.latencyMs = latencyMs;
      logEntry.status = response.ok ? `SUCCESS (${response.status})` : `FAILED (${response.status})`;
      logEntry.response = resData;

      if (resData?.lead_id) {
        this.setLastLeadId(resData.lead_id);
      }

      webhookService.addLog(logEntry);
      return { success: response.ok, httpCode: response.status, data: resData, payload, curl };
    } catch (directErr) {
      // 2. Second attempt: Fallback to Vite proxy if browser blocked by CORS
      try {
        const proxyResponse = await fetch(proxyUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        });

        const latencyMs = Math.round(performance.now() - startTime);
        const resData = await proxyResponse.json().catch(() => ({ statusText: proxyResponse.statusText }));

        logEntry.httpCode = proxyResponse.status;
        logEntry.latencyMs = latencyMs;
        logEntry.status = proxyResponse.ok
          ? `SUCCESS via Proxy (${proxyResponse.status})`
          : `FAILED via Proxy (${proxyResponse.status})`;
        logEntry.response = resData;

        if (resData?.lead_id) {
          this.setLastLeadId(resData.lead_id);
        }

        webhookService.addLog(logEntry);
        return { success: proxyResponse.ok, httpCode: proxyResponse.status, data: resData, payload, curl };
      } catch (proxyErr) {
        const latencyMs = Math.round(performance.now() - startTime);
        logEntry.httpCode = 0;
        logEntry.latencyMs = latencyMs;
        logEntry.status = 'NETWORK / CORS ERROR';
        logEntry.error = directErr.message;
        logEntry.response = {
          message: 'Failed to reach Machadalo endpoint directly or via proxy.',
          error: directErr.message,
          hint: 'Verify internet connectivity and that the X-API-Key is authorized.'
        };

        webhookService.addLog(logEntry);
        return { success: false, httpCode: 0, error: directErr.message, payload, curl };
      }
    }
  }

  // PUT: Update an existing lead by lead_id (supports custom payload or structured models)
  async updateLeadRecord(leadId, leadData, vehicle, dealer, overrides = {}) {
    const cleanLeadId = String(leadId || this.getLastLeadId()).trim();
    let payload;
    if (leadData && typeof leadData === 'object' && leadData['phone-number']) {
      // User provided explicit customized 21-field payload
      payload = { ...leadData, ...overrides };
    } else {
      const basePayload = this.formatPayload(leadData || {}, vehicle, dealer);
      payload = { ...basePayload, ...overrides };
    }

    const apiKey = this.getApiKey();
    const baseDirectUrl = this.getApiUrl();
    const directUrl = `${baseDirectUrl}${cleanLeadId}/`;
    const proxyUrl = `/machadalo-proxy/v0/ui/form-api/v1/customer-enquiry-management/customer-enquiry-form/records/${cleanLeadId}/`;

    const headers = {
      'X-API-Key': apiKey,
      'Content-Type': 'application/json'
    };

    const curl = this.generateCurl(directUrl, apiKey, payload, 'PUT');

    const logEntry = {
      id: `machadalo_put_${Date.now()}`,
      timestamp: new Date().toISOString(),
      direction: 'OUTBOUND',
      eventName: 'machadalo.lead.record.update',
      targetUrl: directUrl,
      payload,
      curl,
      status: 'DISPATCHING',
      httpCode: 0,
      latencyMs: 0,
      response: null,
      error: null
    };

    const startTime = performance.now();

    // 1. Direct call
    try {
      const response = await fetch(directUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify(payload)
      });

      const latencyMs = Math.round(performance.now() - startTime);
      const resData = await response.json().catch(() => ({ statusText: response.statusText }));

      logEntry.httpCode = response.status;
      logEntry.latencyMs = latencyMs;
      logEntry.status = response.ok ? `SUCCESS PUT (${response.status})` : `FAILED PUT (${response.status})`;
      logEntry.response = resData;

      webhookService.addLog(logEntry);
      return { success: response.ok, httpCode: response.status, data: resData, payload, curl };
    } catch (directErr) {
      // 2. Fallback to proxy
      try {
        const proxyResponse = await fetch(proxyUrl, {
          method: 'PUT',
          headers,
          body: JSON.stringify(payload)
        });

        const latencyMs = Math.round(performance.now() - startTime);
        const resData = await proxyResponse.json().catch(() => ({ statusText: proxyResponse.statusText }));

        logEntry.httpCode = proxyResponse.status;
        logEntry.latencyMs = latencyMs;
        logEntry.status = proxyResponse.ok
          ? `SUCCESS PUT via Proxy (${proxyResponse.status})`
          : `FAILED PUT via Proxy (${proxyResponse.status})`;
        logEntry.response = resData;

        webhookService.addLog(logEntry);
        return { success: proxyResponse.ok, httpCode: proxyResponse.status, data: resData, payload, curl };
      } catch (proxyErr) {
        const latencyMs = Math.round(performance.now() - startTime);
        logEntry.httpCode = 0;
        logEntry.latencyMs = latencyMs;
        logEntry.status = 'NETWORK / CORS ERROR (PUT)';
        logEntry.error = directErr.message;
        logEntry.response = {
          message: 'Failed to reach Machadalo PUT endpoint directly or via proxy.',
          error: directErr.message
        };

        webhookService.addLog(logEntry);
        return { success: false, httpCode: 0, error: directErr.message, payload, curl };
      }
    }
  }

  generateGetCurl(url, apiKey) {
    return `curl --globoff --request GET '${url}' \\\n  --header 'X-API-Key: ${apiKey}'`;
  }

  // GET: Fetch list of leads with pagination (?page=1&page_size=20)
  async fetchLeadRecords(page = 1, pageSize = 20) {
    const apiKey = this.getApiKey();
    const query = `?page=${page}&page_size=${pageSize}`;
    const directUrl = `${this.getApiUrl()}${query}`;
    const proxyUrl = `/machadalo-proxy/v0/ui/form-api/v1/customer-enquiry-management/customer-enquiry-form/records/${query}`;
    const curl = this.generateGetCurl(directUrl, apiKey);

    const headers = {
      'X-API-Key': apiKey
    };

    const logEntry = {
      id: `machadalo_list_${Date.now()}`,
      timestamp: new Date().toISOString(),
      direction: 'OUTBOUND',
      eventName: 'machadalo.leads.list',
      targetUrl: directUrl,
      payload: { page, pageSize },
      curl,
      status: 'DISPATCHING',
      httpCode: 0,
      latencyMs: 0,
      response: null,
      error: null
    };

    const startTime = performance.now();

    try {
      const response = await fetch(directUrl, { method: 'GET', headers });
      const latencyMs = Math.round(performance.now() - startTime);
      const resData = await response.json().catch(() => ({ statusText: response.statusText }));

      logEntry.httpCode = response.status;
      logEntry.latencyMs = latencyMs;
      logEntry.status = response.ok ? `SUCCESS (${response.status})` : `FAILED (${response.status})`;
      logEntry.response = resData;
      webhookService.addLog(logEntry);

      return {
        success: response.ok,
        httpCode: response.status,
        records: Array.isArray(resData?.records) ? resData.records : [],
        data: resData,
        curl
      };
    } catch (directErr) {
      try {
        const proxyResponse = await fetch(proxyUrl, { method: 'GET', headers });
        const latencyMs = Math.round(performance.now() - startTime);
        const resData = await proxyResponse.json().catch(() => ({ statusText: proxyResponse.statusText }));

        logEntry.httpCode = proxyResponse.status;
        logEntry.latencyMs = latencyMs;
        logEntry.status = proxyResponse.ok
          ? `SUCCESS via Proxy (${proxyResponse.status})`
          : `FAILED via Proxy (${proxyResponse.status})`;
        logEntry.response = resData;
        webhookService.addLog(logEntry);

        return {
          success: proxyResponse.ok,
          httpCode: proxyResponse.status,
          records: Array.isArray(resData?.records) ? resData.records : [],
          data: resData,
          curl
        };
      } catch (proxyErr) {
        const latencyMs = Math.round(performance.now() - startTime);
        logEntry.httpCode = 0;
        logEntry.latencyMs = latencyMs;
        logEntry.status = 'NETWORK / CORS ERROR (GET LIST)';
        logEntry.error = directErr.message;
        logEntry.response = { message: 'Failed to fetch lead records list', error: directErr.message };
        webhookService.addLog(logEntry);

        return { success: false, httpCode: 0, records: [], error: directErr.message, curl };
      }
    }
  }

  // GET: Fetch single lead detail by lead_id
  async getLeadRecord(leadId) {
    const cleanId = String(leadId || this.getLastLeadId()).trim();
    const apiKey = this.getApiKey();
    const directUrl = `${this.getApiUrl()}${cleanId}/`;
    const proxyUrl = `/machadalo-proxy/v0/ui/form-api/v1/customer-enquiry-management/customer-enquiry-form/records/${cleanId}/`;
    const curl = this.generateGetCurl(directUrl, apiKey);

    const headers = {
      'X-API-Key': apiKey
    };

    const logEntry = {
      id: `machadalo_get_${Date.now()}`,
      timestamp: new Date().toISOString(),
      direction: 'OUTBOUND',
      eventName: 'machadalo.lead.get',
      targetUrl: directUrl,
      payload: { lead_id: cleanId },
      curl,
      status: 'DISPATCHING',
      httpCode: 0,
      latencyMs: 0,
      response: null,
      error: null
    };

    const startTime = performance.now();

    try {
      const response = await fetch(directUrl, { method: 'GET', headers });
      const latencyMs = Math.round(performance.now() - startTime);
      const resData = await response.json().catch(() => ({ statusText: response.statusText }));

      logEntry.httpCode = response.status;
      logEntry.latencyMs = latencyMs;
      logEntry.status = response.ok ? `SUCCESS (${response.status})` : `FAILED (${response.status})`;
      logEntry.response = resData;
      webhookService.addLog(logEntry);

      return { success: response.ok, httpCode: response.status, data: resData, curl };
    } catch (directErr) {
      try {
        const proxyResponse = await fetch(proxyUrl, { method: 'GET', headers });
        const latencyMs = Math.round(performance.now() - startTime);
        const resData = await proxyResponse.json().catch(() => ({ statusText: proxyResponse.statusText }));

        logEntry.httpCode = proxyResponse.status;
        logEntry.latencyMs = latencyMs;
        logEntry.status = proxyResponse.ok
          ? `SUCCESS via Proxy (${proxyResponse.status})`
          : `FAILED via Proxy (${proxyResponse.status})`;
        logEntry.response = resData;
        webhookService.addLog(logEntry);

        return { success: proxyResponse.ok, httpCode: proxyResponse.status, data: resData, curl };
      } catch (proxyErr) {
        const latencyMs = Math.round(performance.now() - startTime);
        logEntry.httpCode = 0;
        logEntry.latencyMs = latencyMs;
        logEntry.status = 'NETWORK / CORS ERROR (GET DETAIL)';
        logEntry.error = directErr.message;
        logEntry.response = { message: 'Failed to fetch single lead detail', error: directErr.message };
        webhookService.addLog(logEntry);

        return { success: false, httpCode: 0, error: directErr.message, curl };
      }
    }
  }
}

export const leadApiService = new LeadApiService();
