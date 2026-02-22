using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.SignalR;
using CoinBoxMining.Infrastructure.Data;
using CoinBoxMining.API.Hubs;
using CoinBoxMining.Core.Entities;
using CoinBoxMining.Core.DTOs;

namespace CoinBoxMining.API.Services;

public class MiningDataService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly IHubContext<MiningHub> _hubContext;
    private readonly ILogger<MiningDataService> _logger;

    public MiningDataService(
        IServiceProvider serviceProvider,
        IHubContext<MiningHub> hubContext,
        ILogger<MiningDataService> logger)
    {
        _serviceProvider = serviceProvider;
        _hubContext = hubContext;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await UpdateMiningData();
                await BroadcastMiningData();
                await Task.Delay(TimeSpan.FromSeconds(3), stoppingToken); // Actualizar cada 3 segundos
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error en MiningDataService");
                await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);
            }
        }
    }

    private async Task UpdateMiningData()
    {
        using var scope = _serviceProvider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        // Obtener todos los mineros activos
        var miners = await db.Miners.ToListAsync();

        var random = new Random();

        foreach (var miner in miners)
        {
            // Simular variaciones en los datos
            miner.Hashrate = Math.Max(0, miner.Hashrate + (decimal)(random.NextDouble() * 10 - 5));
            miner.Temperature = Math.Max(0, miner.Temperature + (decimal)(random.NextDouble() * 4 - 2));
            miner.Uptime = Math.Min(100, Math.Max(0, miner.Uptime + (decimal)(random.NextDouble() * 2 - 1)));
            miner.LastUpdate = DateTime.UtcNow;

            // Simular cambios de estado ocasionalmente
            if (random.NextDouble() < 0.05) // 5% de probabilidad
            {
                miner.Status = random.NextDouble() > 0.1 ? "active" : "inactive";
            }
        }

        // Actualizar pools
        var pools = await db.Pools.Where(p => p.IsActive).ToListAsync();
        foreach (var pool in pools)
        {
            pool.Hashrate = Math.Max(0, pool.Hashrate + (decimal)(random.NextDouble() * 20 - 10));
            pool.Workers = await db.Miners.CountAsync(m => m.PoolId == pool.Id && m.Status == "active");
            pool.Earnings += (decimal)(random.NextDouble() * 0.001);
            pool.LastUpdate = DateTime.UtcNow;
        }

        await db.SaveChangesAsync();
    }

    private async Task BroadcastMiningData()
    {
        using var scope = _serviceProvider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        var miners = await db.Miners
            .Include(m => m.Pool)
            .ToListAsync();

        var pools = await db.Pools
            .Where(p => p.IsActive)
            .ToListAsync();

        var totalHashrate = miners.Where(m => m.Status == "active").Sum(m => m.Hashrate);
        var activeMiners = miners.Count(m => m.Status == "active");
        var totalEarnings = pools.Sum(p => p.Earnings);
        var poolHashrate = pools.Sum(p => p.Hashrate);

        var miningData = new MiningDataDto
        {
            TotalHashrate = totalHashrate,
            ActiveMiners = activeMiners,
            TotalEarnings = totalEarnings,
            PoolHashrate = poolHashrate,
            Miners = miners.Select(m => new MinerDto
            {
                Id = m.Id,
                Name = m.Name,
                Model = m.Model,
                Hashrate = m.Hashrate,
                Temperature = m.Temperature,
                Status = m.Status,
                Pool = m.Pool?.Name ?? "Sin pool",
                Uptime = m.Uptime,
                LastUpdate = m.LastUpdate
            }).ToList(),
            Pools = pools.Select(p => new PoolDto
            {
                Id = p.Id,
                Name = p.Name,
                Hashrate = p.Hashrate,
                Workers = p.Workers,
                Earnings = p.Earnings,
                WalletAddress = p.WalletAddress,
                IsActive = p.IsActive
            }).ToList()
        };

        // Enviar a todos los clientes conectados
        await _hubContext.Clients.Group("MiningUpdates").SendAsync("MiningDataUpdate", miningData);
    }
}

