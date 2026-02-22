using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CoinBoxMining.Core.DTOs;
using CoinBoxMining.Infrastructure.Data;

namespace CoinBoxMining.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MiningController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public MiningController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("data")]
    public async Task<ActionResult<MiningDataDto>> GetMiningData()
    {
        var userId = GetUserId();
        var userRole = GetUserRole();

        var minersQuery = _context.Miners.AsQueryable();
        var poolsQuery = _context.Pools.Where(p => p.IsActive).AsQueryable();

        // Los clientes solo ven sus propios datos
        if (userRole == "Cliente")
        {
            minersQuery = minersQuery.Where(m => m.UserId == userId);
            poolsQuery = poolsQuery.Where(p => p.UserId == userId);
        }

        var miners = await minersQuery
            .Include(m => m.Pool)
            .ToListAsync();

        var pools = await poolsQuery.ToListAsync();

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

        return Ok(miningData);
    }

    [HttpGet("miners")]
    [Authorize(Policy = "ManagerOrAdmin")]
    public async Task<ActionResult> GetMiners()
    {
        var miners = await _context.Miners
            .Include(m => m.Pool)
            .Include(m => m.User)
            .ToListAsync();

        return Ok(miners);
    }

    [HttpGet("pools")]
    public async Task<ActionResult> GetPools()
    {
        var userId = GetUserId();
        var userRole = GetUserRole();

        var poolsQuery = _context.Pools.Where(p => p.IsActive).AsQueryable();

        if (userRole == "Cliente")
        {
            poolsQuery = poolsQuery.Where(p => p.UserId == userId);
        }

        var pools = await poolsQuery.ToListAsync();
        return Ok(pools);
    }

    private int? GetUserId()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        return userIdClaim != null ? int.Parse(userIdClaim.Value) : null;
    }

    private string GetUserRole()
    {
        return User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value ?? "Cliente";
    }
}

