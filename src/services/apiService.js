// API Service for Test Finance Vehicle Integration

class ApiService {
  constructor() {
    this.config = {
      apiBaseUrl: localStorage.getItem('tf_api_base_url') || 'http://localhost:8000/api',
      bearerToken: localStorage.getItem('tf_api_token') || 'Bearer tf_sec_token_9981a',
      isLiveApi: localStorage.getItem('tf_is_live_api') === 'true',
      orgId: 'TEST_FINANCE',
      appId: 'test-finance-los',
      sourceSystem: 'TF_LOS',
      commSource: 'COMM_ENGINE'
    };

    this.eventLogs = [];
    this.listeners = new Set();
  }

  updateConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
    localStorage.setItem('tf_api_base_url', this.config.apiBaseUrl);
    localStorage.setItem('tf_api_token', this.config.bearerToken);
    localStorage.setItem('tf_is_live_api', this.config.isLiveApi.toString());
    this.notify();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((listener) => {
      try {
        listener({ logs: [...this.eventLogs], config: { ...this.config } });
      } catch (e) {
        console.error('Listener notification error:', e);
      }
    });
  }

  generateEnvelope(eventName, data, recordId = 'APP-2026-000123', correlationId = 'journey-000123', source = null) {
    const eventId = `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const sourceSystem = source || this.config.sourceSystem;
    return {
      event_id: eventId,
      event_name: eventName,
      event_version: '1.0',
      event_time: new Date().toISOString(),
      source_system: sourceSystem,
      organisation_id: this.config.orgId,
      application_id: this.config.appId,
      external_record_id: recordId,
      correlation_id: correlationId,
      idempotency_key: `${sourceSystem}:${recordId}:${eventName}:${Date.now()}`,
      data: data || {}
    };
  }

  generateCurl(url, headers, body) {
    const headerFlags = Object.entries(headers)
      .map(([k, v]) => `-H "${k}: ${v}"`)
      .join(' \\\n  ');
    return `curl -X POST "${url}" \\\n  ${headerFlags} \\\n  -d '${JSON.stringify(body, null, 2)}'`;
  }

  async sendEvent(eventName, data, recordId = 'APP-2026-000123', endpoint = '/events/ingest', source = null) {
    const envelope = this.generateEnvelope(eventName, data, recordId, `corr-${recordId}`, source);
    const targetUrl = `${this.config.apiBaseUrl.replace(/\/+$/, '')}/${endpoint.replace(/^\/+/, '')}`;
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': this.config.bearerToken,
      'X-Organisation-ID': this.config.orgId,
      'X-Source-System': envelope.source_system
    };

    const curlCommand = this.generateCurl(targetUrl, headers, envelope);
    const logEntry = {
      id: envelope.event_id,
      timestamp: envelope.event_time,
      eventName,
      endpoint,
      direction: 'OUTBOUND',
      sourceSystem: envelope.source_system,
      requestPayload: envelope,
      curlCommand,
      status: 'PROCESSING',
      httpCode: 0,
      responsePayload: null,
      error: null
    };

    this.eventLogs.unshift(logEntry);
    this.notify();

    if (this.config.isLiveApi) {
      try {
        const response = await fetch(targetUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(envelope)
        });

        const resData = await response.json().catch(() => ({ statusText: response.statusText }));
        logEntry.httpCode = response.status;
        logEntry.status = response.ok ? 'SUCCESS (HTTP ' + response.status + ')' : 'FAILED (HTTP ' + response.status + ')';
        logEntry.responsePayload = resData;
        this.notify();
        return { success: response.ok, response: resData, envelope };
      } catch (err) {
        logEntry.httpCode = 0;
        logEntry.status = 'NETWORK_ERROR (Live API unreachable)';
        logEntry.error = err.message;
        logEntry.responsePayload = {
          success: false,
          error: err.message,
          hint: 'Target API endpoint could not be reached. Ensure your backend server is running at ' + this.config.apiBaseUrl
        };
        this.notify();
        return { success: false, error: err.message, envelope };
      }
    } else {
      // Simulation / Mock Mode
      await new Promise((r) => setTimeout(r, 400));
      const mockResponse = {
        success: true,
        status: 'ACCEPTED',
        event_id: envelope.event_id,
        request_id: `req_${Math.random().toString(36).substring(2, 9)}`,
        received_at: new Date().toISOString(),
        message: `Event [${eventName}] processed successfully by ${this.config.appId}`,
        echo_data_summary: {
          event_name: eventName,
          record_id: recordId,
          fields_processed: Object.keys(data || {}).length
        }
      };

      logEntry.httpCode = 202;
      logEntry.status = 'ACCEPTED (202)';
      logEntry.responsePayload = mockResponse;
      this.notify();
      return { success: true, response: mockResponse, envelope };
    }
  }

  receiveInboundEvent(eventName, data, sourceSystem = 'TF_LOS', recordId = 'APP-2026-000123') {
    const envelope = this.generateEnvelope(eventName, data, recordId, `corr-${recordId}`, sourceSystem);
    const logEntry = {
      id: envelope.event_id,
      timestamp: envelope.event_time,
      eventName,
      endpoint: '/webhooks/tf-events',
      direction: 'INBOUND',
      sourceSystem,
      requestPayload: envelope,
      curlCommand: `# Simulated Inbound Webhook from ${sourceSystem}\n${JSON.stringify(envelope, null, 2)}`,
      status: 'RECEIVED & PROCESSED',
      httpCode: 200,
      responsePayload: {
        success: true,
        acknowledgement_id: `ack_${Math.random().toString(36).substring(2, 8)}`,
        processed_at: new Date().toISOString()
      },
      error: null
    };

    this.eventLogs.unshift(logEntry);
    this.notify();
    return envelope;
  }

  clearLogs() {
    this.eventLogs = [];
    this.notify();
  }
}

export const apiService = new ApiService();
