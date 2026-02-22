using Microsoft.AspNetCore.SignalR;
using CoinBoxMining.Core.DTOs;

namespace CoinBoxMining.API.Hubs;

public class MiningHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        await base.OnConnectedAsync();
        await Clients.Caller.SendAsync("Connected", "Conectado al hub de minería");
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        await base.OnDisconnectedAsync(exception);
    }

    // Los clientes pueden suscribirse a actualizaciones
    public async Task SubscribeToUpdates()
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, "MiningUpdates");
    }

    public async Task UnsubscribeFromUpdates()
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, "MiningUpdates");
    }
}

