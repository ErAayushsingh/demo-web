// Webhook Integration Service for Test Finance
// Handles Outbound webhook dispatches to external platforms & Inbound configuration

class WebhookService {
  constructor() {
    const savedConfig = localStorage.getItem('tf_webhook_config');
    this.config = savedConfig
      ? JSON.parse(savedConfig)
      : {
          outboundEnabled: false,
          targetWebhookUrl: 'https://webhook.site/test-finance-endpoint',
          authToken: 'Bearer tf_sec_prod_key_9921',
          customHeaderName: 'X-Client-Signature',
          customHeaderValue: 'TF_SIGNATURE_VERIFIED',
          subscribedEvents: [
            'lead.created',
            'finance.quote.calculated',
            'finance.application.created',
            'finance.kyc.completed',
            'finance.credit.approved',
            'finance.sanction.accepted',
            'finance.mandate.registered',
            'finance.agreement.signed',
            'finance.downpayment.completed',
            'finance.disbursement.completed',
            'finance.emi.paid'
          ],
          inboundSecret: 'whsec_test_finance_2026_xyz'
        };

    const savedLogs = localStorage.getItem('tf_webhook_logs');
    this.logs = savedLogs ? JSON.parse(savedLogs) : [];
    this.listeners = new Set();
  }

  saveConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
    localStorage.setItem('tf_webhook_config', JSON.stringify(this.config));
    this.notify();
  }

  addLog(entry) {
    this.logs.unshift(entry);
    if (this.logs.length > 50) this.logs.pop(); // keep last 50
    localStorage.setItem('tf_webhook_logs', JSON.stringify(this.logs));
    this.notify();
  }

  clearLogs() {
    this.logs = [];
    localStorage.setItem('tf_webhook_logs', JSON.stringify([]));
    this.notify();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((listener) => {
      try {
        listener({ config: { ...this.config }, logs: [...this.logs] });
      } catch (e) {
        console.error('Webhook notification error:', e);
      }
    });
  }

  // Dispatch an Outbound Webhook event to the external platform
  async dispatchEvent(eventName, payload, correlationId = 'APP-2026-000123') {
    if (!this.config.outboundEnabled && !payload.__forceTest) {
      return { skipped: true, reason: 'Outbound webhooks disabled in Settings' };
    }

    if (!payload.__forceTest && !this.config.subscribedEvents.includes(eventName)) {
      return { skipped: true, reason: 'Event not subscribed in settings' };
    }

    const envelope = {
      event_id: `evt_wh_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      event_name: eventName,
      timestamp: new Date().toISOString(),
      source: 'TEST_FINANCE_PLATFORM',
      target: this.config.targetWebhookUrl,
      correlation_id: correlationId,
      data: payload
    };

    const startTime = performance.now();
    const logEntry = {
      id: envelope.event_id,
      timestamp: envelope.timestamp,
      direction: 'OUTBOUND',
      eventName,
      targetUrl: this.config.targetWebhookUrl,
      payload: envelope,
      status: 'DISPATCHING',
      httpCode: 0,
      latencyMs: 0,
      response: null,
      error: null
    };

    this.addLog(logEntry);

    try {
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': this.config.authToken
      };
      if (this.config.customHeaderName && this.config.customHeaderValue) {
        headers[this.config.customHeaderName] = this.config.customHeaderValue;
      }

      const response = await fetch(this.config.targetWebhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(envelope)
      });

      const latencyMs = Math.round(performance.now() - startTime);
      const resData = await response.json().catch(() => ({ statusText: response.statusText }));

      logEntry.httpCode = response.status;
      logEntry.latencyMs = latencyMs;
      logEntry.status = response.ok ? `SUCCESS (${response.status})` : `FAILED (${response.status})`;
      logEntry.response = resData;
      this.notify();

      return { success: response.ok, status: response.status, data: resData, latencyMs };
    } catch (err) {
      const latencyMs = Math.round(performance.now() - startTime);
      logEntry.httpCode = 0;
      logEntry.latencyMs = latencyMs;
      logEntry.status = 'NETWORK / CORS ERROR';
      logEntry.error = err.message;
      logEntry.response = {
        message: 'Could not connect to external webhook URL. Ensure endpoint is active and supports CORS POST requests.',
        error_detail: err.message
      };
      this.notify();

      return { success: false, error: err.message, latencyMs };
    }
  }

  // Process an Inbound Webhook event from an external platform into Test Finance
  processInboundWebhook(incomingJson, onApplyAction) {
    const timestamp = new Date().toISOString();
    const eventId = incomingJson.event_id || `evt_in_${Date.now()}`;
    const eventName = incomingJson.event_name || incomingJson.event || 'generic.incoming.event';

    const logEntry = {
      id: eventId,
      timestamp,
      direction: 'INBOUND',
      eventName,
      targetUrl: 'Local Platform Receiver',
      payload: incomingJson,
      status: 'RECEIVED & APPLIED',
      httpCode: 200,
      latencyMs: 5,
      response: {
        acknowledgement: 'SUCCESS',
        received_at: timestamp,
        applied_to_journey: true
      },
      error: null
    };

    this.addLog(logEntry);

    if (onApplyAction) {
      onApplyAction(incomingJson);
    }

    return { success: true, eventId, eventName };
  }
}

export const webhookService = new WebhookService();

