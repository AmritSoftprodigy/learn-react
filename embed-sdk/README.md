# RAG SAS Embed SDK

Use this script to embed chat on a client website.

## Basic Usage

```html
<script src="http://localhost:5000/embed-sdk/widget.js"></script>
<script>
  window.RagSasChat.init({
    apiKey: "pk_your_publishable_key",
    baseUrl: "http://localhost:5000",
    title: "Need help?",
  });
</script>
```

## Configuration

- `apiKey` (required): client publishable API key
- `baseUrl`: backend URL
- `title`: widget title
- `buttonLabel`: launcher button text
- `primaryColor`: accent color
- `storageKey`: localStorage key for session persistence
- `timeoutMs`: request timeout in ms
- `debug`: enable debug logs
- `onOpen`, `onMessage`, `onError`, `onEscalate`: hooks
