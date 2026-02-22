using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BCrypt.Net;
using CoinBoxMining.Core.Entities;
using CoinBoxMining.Infrastructure.Data;

namespace CoinBoxMining.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "AdminOnly")]
public class SeedController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SeedController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost("miners")]
    public async Task<ActionResult> SeedMiners()
    {
        var pools = await _context.Pools.ToListAsync();
        if (!pools.Any())
        {
            return BadRequest(new { message = "Primero crea pools" });
        }

        var random = new Random();
        var miners = new List<Miner>();

        for (int i = 1; i <= 10; i++)
        {
            var pool = pools[random.Next(pools.Count)];
            miners.Add(new Miner
            {
                Name = $"Antminer S21+ #{i}",
                Model = "Antminer S21+",
                SerialNumber = $"SN{i:D6}",
                IpAddress = $"192.168.1.{100 + i}",
                Hashrate = random.Next(50, 150),
                Temperature = random.Next(60, 80),
                Status = random.NextDouble() > 0.1 ? "active" : "inactive",
                Uptime = random.Next(50, 100),
                PoolId = pool.Id,
                LastUpdate = DateTime.UtcNow,
                CreatedAt = DateTime.UtcNow
            });
        }

        _context.Miners.AddRange(miners);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Se crearon {miners.Count} mineros" });
    }

    [HttpPost("pools")]
    public async Task<ActionResult> SeedPools()
    {
        var pools = new List<Pool>
        {
            new Pool
            {
                Name = "Pool 1",
                Url = "stratum+tcp://pool1.example.com:3333",
                WalletAddress = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
                Hashrate = 200,
                Workers = 10,
                Earnings = 0.1m,
                IsActive = true,
                LastUpdate = DateTime.UtcNow,
                CreatedAt = DateTime.UtcNow
            },
            new Pool
            {
                Name = "Pool 2",
                Url = "stratum+tcp://pool2.example.com:3333",
                WalletAddress = "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4",
                Hashrate = 150,
                Workers = 8,
                Earnings = 0.05m,
                IsActive = true,
                LastUpdate = DateTime.UtcNow,
                CreatedAt = DateTime.UtcNow
            }
        };

        _context.Pools.AddRange(pools);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Se crearon {pools.Count} pools" });
    }
}

