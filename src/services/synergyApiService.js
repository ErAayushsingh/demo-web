// Synergytop Multi-Service API Integration (16 Business Services)
// Exposes POST, PUT, GET for all business services on https://testapi.synergytop.com

import { webhookService } from './webhookService';

export const SYNERGY_SERVICES = {
  MASTER_FINANCE: {
    key: 'new-vehicle-finance-enquiry-to-disbursement',
    name: 'New Vehicle Finance Master Form (Enquiry to Disbursement)',
    path: '/v0/ui/form-api/v1/new-vehicle-finance-2/new-vehicle-finance-enquiry-to-disbursement/records/'
  },
  NEW_VEHICLE_ENQUIRY: {
    key: 'new-vehicle-finance-enquiry-to-disbursement',
    name: 'New Vehicle Finance Master Form',
    path: '/v0/ui/form-api/v1/new-vehicle-finance-2/new-vehicle-finance-enquiry-to-disbursement/records/'
  },
  CUSTOMER_PROFILE: {
    key: 'customer-profile',
    name: 'Customer Management Profile',
    path: '/v0/ui/form-api/v1/customer-management/customer-profile-form/records/'
  },
  CUSTOMER_CONSENT: {
    key: 'customer-consent',
    name: 'Customer Consent Management',
    path: '/v0/ui/form-api/v1/customer-consent-management/customer-consent-form/records/'
  },
  LEAD_ENQUIRY: {
    key: 'lead-enquiry',
    name: 'Lead Enquiry Lead Generation',
    path: '/v0/ui/form-api/v1/lead-enquiry/lead-enquiry-lead-generation/records/'
  },
  FINANCE_REQUIREMENT: {
    key: 'finance-requirement',
    name: 'Finance Requirement Management',
    path: '/v0/ui/form-api/v1/finance-requirement-management/finance-requirement-form/records/'
  },
  FINANCE_APPLICATION: {
    key: 'finance-application',
    name: 'Finance Application Management',
    path: '/v0/ui/form-api/v1/finance-application-management/finance-application-form/records/'
  },
  LEAD_ASSIGNMENT: {
    key: 'lead-assignment',
    name: 'Lead Details Assignment',
    path: '/v0/ui/form-api/v1/lead-management/lead-details-assignment-form/records/'
  },
  KYC_STATUS: {
    key: 'kyc-status',
    name: 'KYC Management Status',
    path: '/v0/ui/form-api/v1/kyc-management/kyc-status-form/records/'
  },
  CREDIT_ASSESSMENT: {
    key: 'credit-assessment',
    name: 'Credit Assessment Management',
    path: '/v0/ui/form-api/v1/credit-assessment-management/credit-assessment-form/records/'
  },
  LOAN_SANCTION: {
    key: 'loan-sanction',
    name: 'Loan Approval & Sanction',
    path: '/v0/ui/form-api/v1/loan-approval-sanction-management/loan-decision-sanction-form/records/'
  },
  AGREEMENT_ESIGN: {
    key: 'agreement-esign',
    name: 'Agreement & eSign Management',
    path: '/v0/ui/form-api/v1/agreement-esign-management/agreement-esign-form/records/'
  },
  PAYMENT_DISBURSEMENT: {
    key: 'payment-disbursement',
    name: 'Payment & Disbursement Management',
    path: '/v0/ui/form-api/v1/payment-disbursement-management/payment-disbursement-form/records/'
  },
  EMI_COLLECTION: {
    key: 'emi-collection',
    name: 'EMI & Collection Management',
    path: '/v0/ui/form-api/v1/emi-collection-management/emi-collection-form/records/'
  },
  LOAN_CLOSURE: {
    key: 'loan-closure',
    name: 'Loan Closure & NOC Management',
    path: '/v0/ui/form-api/v1/loan-closure-management/loan-closure-noc-form/records/'
  },
  SALES_FOLLOWUP: {
    key: 'sales-followup',
    name: 'Sales Follow-up Management',
    path: '/v0/ui/form-api/v1/sales-follow-up-management/sales-follow-up-form/records/'
  },
  TEST_DRIVE: {
    key: 'test-drive',
    name: 'Test Drive Management',
    path: '/v0/ui/form-api/v1/test-drive-management/test-drive-booking-form/records/'
  }
};

class SynergyApiService {
  getBaseUrl() {
    const fromStorage = localStorage.getItem('tf_synergy_base_url');
    if (fromStorage && fromStorage.trim()) return fromStorage.trim();
    return import.meta.env.VITE_SYNERGY_BASE_URL || 'https://testapi.synergytop.com';
  }

  setBaseUrl(url) {
    if (url) localStorage.setItem('tf_synergy_base_url', url.trim());
  }

  getApiKey() {
    const fromStorage = localStorage.getItem('tf_synergy_api_key');
    if (fromStorage && fromStorage.trim()) return fromStorage.trim();
    return import.meta.env.VITE_SYNERGY_API_KEY || 'a312be07-f531-455e-9d21-7133c6f2c115';
  }

  setApiKey(key) {
    if (key) localStorage.setItem('tf_synergy_api_key', key.trim());
  }

  // Local persistent storage of submitted leads so Agent Portal always has full data
  getLocalLeads() {
    try {
      const data = localStorage.getItem('tf_agent_leads_store');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  saveLocalLead(leadObj) {
    try {
      const existing = this.getLocalLeads();
      const updated = [leadObj, ...existing.filter((l) => l.lead_id !== leadObj.lead_id)];
      localStorage.setItem('tf_agent_leads_store', JSON.stringify(updated.slice(0, 100)));
    } catch (e) {
      console.warn('Failed to save local lead:', e);
    }
  }

  updateLocalLead(leadId, updates) {
    try {
      const existing = this.getLocalLeads();
      const updated = existing.map((l) => (l.lead_id === leadId ? { ...l, ...updates } : l));
      localStorage.setItem('tf_agent_leads_store', JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to update local lead:', e);
    }
  }

  generateCurl(url, method = 'POST', payload = null) {
    const apiKey = this.getApiKey();
    if (method === 'GET' || !payload) {
      return `curl --globoff --request ${method} '${url}' \\\n  --header 'X-API-Key: ${apiKey}'`;
    }
    return `curl --globoff --request ${method} '${url}' \\\n  --header 'X-API-Key: ${apiKey}' \\\n  --header 'Content-Type: application/json' \\\n  --data-raw '${JSON.stringify(payload)}'`;
  }

  // Generic Request Dispatcher with automatic Proxy & Direct fallback
  async dispatch(servicePath, method = 'POST', payload = null, eventName = 'synergy.event') {
    const base = this.getBaseUrl();
    
    // Normalize path: Django requires trailing slash on endpoint, but NOT after query parameters!
    let cleanPath = servicePath;
    if (servicePath.includes('?')) {
      const [pathPart, queryPart] = servicePath.split('?');
      const normalizedPath = pathPart.endsWith('/') ? pathPart : `${pathPart}/`;
      cleanPath = `${normalizedPath}?${queryPart}`;
    } else {
      cleanPath = servicePath.endsWith('/') ? servicePath : `${servicePath}/`;
    }

    const directUrl = `${base}${cleanPath}`;
    const proxyUrl = `/synergy-proxy${cleanPath}`;
    const apiKey = this.getApiKey();

    const headers = {
      'X-API-Key': apiKey,
      ...(payload ? { 'Content-Type': 'application/json' } : {})
    };

    const curl = this.generateCurl(directUrl, method, payload);

    const logEntry = {
      id: `syn_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      direction: 'OUTBOUND',
      eventName,
      targetUrl: directUrl,
      method,
      payload,
      curl,
      status: 'DISPATCHING',
      httpCode: 0,
      latencyMs: 0,
      response: null,
      error: null
    };

    const startTime = performance.now();

    // 1. Try via proxy first (for smooth CORS on localhost & Netlify rewrites)
    try {
      const fetchOptions = {
        method,
        headers,
        ...(payload ? { body: JSON.stringify(payload) } : {})
      };

      let response = await fetch(proxyUrl, fetchOptions);
      const contentType = response.headers.get('content-type') || '';
      
      // If proxy route is missing (returns 404 or SPA HTML index), fall through to direct call
      if (response.status === 404 || contentType.includes('text/html')) {
        throw new Error(`Proxy route returned HTTP ${response.status}`);
      }

      let resData = await response.json().catch(() => ({ statusText: response.statusText }));
      const latencyMs = Math.round(performance.now() - startTime);

      logEntry.httpCode = response.status;
      logEntry.latencyMs = latencyMs;
      logEntry.status = response.ok ? `SUCCESS (${response.status})` : `HTTP ${response.status}`;
      logEntry.response = resData;

      webhookService.addLog(logEntry);
      return { success: response.ok, httpCode: response.status, data: resData, curl, url: directUrl };
    } catch (proxyErr) {
      // 2. Direct call fallback
      try {
        const fetchOptions = {
          method,
          headers,
          ...(payload ? { body: JSON.stringify(payload) } : {})
        };

        let directResponse = await fetch(directUrl, fetchOptions);
        let resData = await directResponse.json().catch(() => ({ statusText: directResponse.statusText }));
        const latencyMs = Math.round(performance.now() - startTime);

        logEntry.httpCode = directResponse.status;
        logEntry.latencyMs = latencyMs;
        logEntry.status = directResponse.ok ? `SUCCESS (${directResponse.status})` : `HTTP ${directResponse.status}`;
        logEntry.response = resData;

        webhookService.addLog(logEntry);
        return { success: directResponse.ok, httpCode: directResponse.status, data: resData, curl, url: directUrl };
      } catch (directErr) {
        const latencyMs = Math.round(performance.now() - startTime);
        logEntry.httpCode = 0;
        logEntry.latencyMs = latencyMs;
        logEntry.status = 'NETWORK / CORS ERROR';
        logEntry.error = directErr.message;
        logEntry.response = { message: 'Could not reach server', error: directErr.message };

        webhookService.addLog(logEntry);
        return { success: false, httpCode: 0, error: directErr.message, curl, url: directUrl };
      }
    }
  }

  // --- Specific Business Service Helpers ---

  // 1. New Vehicle Finance Enquiry
  async submitNewVehicleEnquiry(payload) {
    let res = await this.dispatch(
      SYNERGY_SERVICES.NEW_VEHICLE_ENQUIRY.path,
      'POST',
      payload,
      'new_vehicle_finance.enquiry.create'
    );

    // If a new field is not yet accepted/published in Synergytop schema, retry without it
    if (!res.success && res.data?.error?.message?.includes('Field is not accepted:')) {
      const match = res.data.error.message.match(/Field is not accepted:\s*([^\s"]+)/);
      if (match && match[1]) {
        const rejectedField = match[1].trim();
        const filteredPayload = { ...payload };
        delete filteredPayload[rejectedField];
        res = await this.dispatch(
          SYNERGY_SERVICES.NEW_VEHICLE_ENQUIRY.path,
          'POST',
          filteredPayload,
          'new_vehicle_finance.enquiry.create'
        );
      }
    }

    if (res.data?.lead_id) {
      this.saveLocalLead({
        lead_id: res.data.lead_id,
        customer_id: payload['customer-id'] || 'CUST-1001',
        created_at: payload['created-at'] || new Date().toISOString(),
        customer_name: payload['last-machadalo-comment-comment']?.split('-')[0]?.trim() || 'Valued Customer',
        phone: payload['phone-number'],
        model: payload['model'],
        variant: payload['variant'],
        price: payload['ex-showroom-price'],
        city: payload['city'],
        pincode: payload['pincode'],
        finance_required: payload['finance-required'],
        stage: 'Enquiry Received',
        comment: payload['last-machadalo-comment-comment'],
        advisor: payload['dealer-name'] || 'Assigned Dealership'
      });
    }
    return res;
  }

  // 2. Customer Profile
  async submitCustomerProfile(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.CUSTOMER_PROFILE.path,
      'POST',
      payload,
      'customer.profile.create'
    );
  }

  // 3. Customer Consent
  async submitCustomerConsent(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.CUSTOMER_CONSENT.path,
      'POST',
      payload,
      'customer.consent.record'
    );
  }

  // 4. Lead Enquiry
  async submitLeadEnquiry(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.LEAD_ENQUIRY.path,
      'POST',
      payload,
      'lead.enquiry.generation'
    );
  }

  // 5. Finance Requirement
  async submitFinanceRequirement(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.FINANCE_REQUIREMENT.path,
      'POST',
      payload,
      'finance.requirement.create'
    );
  }

  // 6. Finance Application
  async submitFinanceApplication(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.FINANCE_APPLICATION.path,
      'POST',
      payload,
      'finance.application.create'
    );
  }

  // 7. Lead Assignment
  async submitLeadAssignment(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.LEAD_ASSIGNMENT.path,
      'POST',
      payload,
      'lead.assignment.update'
    );
  }

  // 8. KYC Status
  async submitKYCStatus(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.KYC_STATUS.path,
      'POST',
      payload,
      'finance.kyc.status'
    );
  }

  // 9. Credit Assessment
  async submitCreditAssessment(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.CREDIT_ASSESSMENT.path,
      'POST',
      payload,
      'finance.credit.assessment'
    );
  }

  // 10. Loan Decision & Sanction
  async submitLoanDecision(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.LOAN_SANCTION.path,
      'POST',
      payload,
      'finance.loan.sanction'
    );
  }

  // 11. Agreement & eSign
  async submitAgreementESign(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.AGREEMENT_ESIGN.path,
      'POST',
      payload,
      'finance.agreement.esign'
    );
  }

  // 12. Payment & Disbursement
  async submitPaymentDisbursement(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.PAYMENT_DISBURSEMENT.path,
      'POST',
      payload,
      'finance.payment.disbursement'
    );
  }

  // 13. EMI & Collection
  async submitEMICollection(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.EMI_COLLECTION.path,
      'POST',
      payload,
      'finance.emi.collection'
    );
  }

  // 14. Loan Closure
  async submitLoanClosure(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.LOAN_CLOSURE.path,
      'POST',
      payload,
      'finance.loan.closure'
    );
  }

  // 15. Sales Follow-up
  async submitSalesFollowUp(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.SALES_FOLLOWUP.path,
      'POST',
      payload,
      'sales.followup.record'
    );
  }

  // 16. Test Drive Booking
  async submitTestDriveBooking(payload) {
    return this.dispatch(
      SYNERGY_SERVICES.TEST_DRIVE.path,
      'POST',
      payload,
      'test_drive.booking.create'
    );
  }

  // Fetch all leads (queries remote API with fallback to local persistent store)
  async fetchAllLeads(page = 1, pageSize = 50) {
    const remote = await this.dispatch(
      `${SYNERGY_SERVICES.NEW_VEHICLE_ENQUIRY.path}?page=${page}&page_size=${pageSize}`,
      'GET',
      null,
      'agent.leads.fetch_all'
    );

    const localLeads = this.getLocalLeads();

    if (remote.success && Array.isArray(remote.data?.records) && remote.data.records.length > 0) {
      // Merge remote records with local store
      const remoteFormatted = remote.data.records.map((r) => ({
        lead_id: r.lead_id || r['external-lead-id'] || `LEAD-${Date.now()}`,
        created_at: r['created-at'] || new Date().toISOString(),
        customer_name: r['full-name'] || r['customer-name'] || (r['last-machadalo-comment-comment']?.split('-')[0]?.trim()) || 'Valued Customer',
        phone: r['phone-number'] || r['mobile'] || '-',
        model: r['model'] || '-',
        variant: r['variant'] || '-',
        price: r['ex-showroom-price'] || '-',
        city: r['city'] || '-',
        pincode: r['pincode'] || '-',
        finance_required: r['finance-required'] || 'YES',
        stage: 'Active Lead',
        comment: r['last-machadalo-comment-comment'] || '',
        advisor: r['dealer-name'] || 'Dealership'
      }));

      return {
        success: true,
        httpCode: remote.httpCode,
        records: [...remoteFormatted, ...localLeads],
        data: remote.data
      };
    }

    // If remote has no records or endpoint returns 404 while being configured, return local leads
    return {
      success: true,
      httpCode: remote.httpCode || 200,
      records: localLeads,
      data: { records: localLeads, notice: 'Displaying active leads recorded on portal' }
    };
  }

  // Update lead by ID (PUT)
  async updateLead(leadId, updatedFields) {
    const cleanId = String(leadId).trim();
    const servicePath = `${SYNERGY_SERVICES.NEW_VEHICLE_ENQUIRY.path}${cleanId}/`;
    let res = await this.dispatch(
      servicePath,
      'PUT',
      updatedFields,
      'new_vehicle_finance.enquiry.update'
    );

    // If a new field is not yet accepted/published in Synergytop schema, retry without it so other fields succeed
    if (!res.success && res.data?.error?.message?.includes('Field is not accepted:')) {
      const match = res.data.error.message.match(/Field is not accepted:\s*([^\s"]+)/);
      if (match && match[1]) {
        const rejectedField = match[1].trim();
        const filteredPayload = { ...updatedFields };
        delete filteredPayload[rejectedField];
        res = await this.dispatch(
          servicePath,
          'PUT',
          filteredPayload,
          'new_vehicle_finance.enquiry.update'
        );
      }
    }

    this.updateLocalLead(cleanId, updatedFields);
    return res;
  }
}

export const synergyApiService = new SynergyApiService();
